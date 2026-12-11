import { pruefeGrundsicherung } from './benefits/grundsicherung.ts';
import { pruefeKinderzuschlag } from './benefits/kinderzuschlag.ts';
import { pruefeWohngeld } from './benefits/wohngeld.ts';
import { pruefeBildungTeilhabe, vorrangPruefung } from './interactions.ts';
import { gemeindenFuerPlz, ortById, ortsWerte, regelwerkFuer } from './rules/registry.ts';
import { regelstand, type RuleSet } from './rules/schema.ts';
import { deckeln, type Teilergebnis } from './status.ts';
import type { Answers, BenefitResult, CheckResult, IsoDate, LocationInfo, Source } from './types.ts';
import { BENEFIT_IDS } from './types.ts';

/** Ermittelt Ort und Mietenstufe: manuelle Angabe > bestätigte Gemeinde > eindeutige PLZ. */
export function ermittleOrt(rs: RuleSet, a: Answers): LocationInfo {
  let gemeindeId = a.gemeindeId && a.gemeindeId !== 'unbekannt' ? a.gemeindeId : undefined;
  if (!gemeindeId && a.gemeindeId !== 'unbekannt' && a.plz) {
    const treffer = gemeindenFuerPlz(rs, a.plz);
    if (treffer.length === 1) gemeindeId = treffer[0]?.id;
  }
  const ort = gemeindeId ? ortById(rs, gemeindeId) : undefined;
  const land = ort ? ortById(rs, ort.parent) : undefined;
  const basis = {
    ...(ort ? { gemeindeId: ort.id, name: ort.name } : {}),
    ...(land ? { land: land.name } : {}),
  };
  const manuell = a.mietstufeManuell;
  if (manuell !== undefined && Number.isInteger(manuell) && manuell >= 1 && manuell <= 7) {
    return { ...basis, mietstufe: manuell, mietstufeHerkunft: 'manuell' };
  }
  const stufe = ortsWerte(rs, ort?.id).mietstufe?.wert;
  if (stufe !== undefined) return { ...basis, mietstufe: stufe, mietstufeHerkunft: 'ortsdaten' };
  return { ...basis, mietstufeHerkunft: 'unbekannt' };
}

function zuErgebnis(rs: RuleSet, t: Teilergebnis): BenefitResult {
  const quellen: Source[] = [];
  for (const id of t.quellen) {
    const q = rs.quellen[id];
    if (q && !quellen.includes(q)) quellen.push(q);
  }
  // Grundsatz: Einschätzungen sind nie stärker als „möglich“.
  const status = t.einschaetzung ? deckeln(t.status, 'moeglich') : t.status;
  return {
    id: t.id,
    status,
    ...(t.betrag && (status === 'wahrscheinlich' || status === 'moeglich') ? { betragMonat: t.betrag } : {}),
    gruende: t.gruende,
    annahmen: t.annahmen,
    wechselwirkungen: t.wechselwirkungen,
    einschaetzung: t.einschaetzung,
    quellen,
    offeneFragen: [...new Set(t.offeneFragen)],
    ...(t.variante ? { variante: t.variante } : {}),
  };
}

export interface CheckOptionen {
  /** Eigenes Regelwerk (z. B. für Tests). Standard: passend zum Stichtag. */
  readonly regeln?: RuleSet;
}

/**
 * Hauptfunktion: prüft alle Leistungen für die Angaben zum Stichtag.
 * Rein funktional – keine Seiteneffekte, kein Netzwerk, kein Speicher.
 */
export function check(antworten: Answers, stichtag: IsoDate, optionen: CheckOptionen = {}): CheckResult {
  const auswahl = optionen.regeln ? { regeln: optionen.regeln, hinweise: [] } : regelwerkFuer(stichtag);
  const rs = auswahl.regeln;
  const ort = ermittleOrt(rs, antworten);

  const wohngeld = pruefeWohngeld(rs, antworten, ort);
  const kiz = pruefeKinderzuschlag(rs, antworten);
  const gs = pruefeGrundsicherung(rs, antworten);
  const z = { wohngeld, kinderzuschlag: kiz.teil, grundsicherung: gs.teil, kiz: kiz.rechnung, gs: gs.rechnung, gsAusschluss: gs.ausschluss };
  vorrangPruefung(rs, antworten, z);
  const but = pruefeBildungTeilhabe(rs, antworten, z);

  const teile: Record<(typeof BENEFIT_IDS)[number], Teilergebnis> = {
    wohngeld,
    kinderzuschlag: kiz.teil,
    bildung_teilhabe: but,
    grundsicherung: gs.teil,
  };
  return {
    stichtag,
    regeln: {
      id: rs.id,
      titel: rs.titel,
      gueltigAb: rs.gueltigAb,
      gueltigBis: rs.gueltigBis,
      stand: regelstand(rs),
      hinweise: [...auswahl.hinweise, ...rs.hinweise],
    },
    ort,
    leistungen: BENEFIT_IDS.map((id) => zuErgebnis(rs, teile[id])),
  };
}
