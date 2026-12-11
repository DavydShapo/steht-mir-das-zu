import type { GrundsicherungAusschluss, GrundsicherungRechnung } from './benefits/grundsicherung.ts';
import type { KizRechnung } from './benefits/kinderzuschlag.ts';
import type { RuleSet } from './rules/schema.ts';
import { deckeln, euro, neuesTeilergebnis, staerke, type Teilergebnis } from './status.ts';
import type { Answers, BenefitId, Message, Range, Status } from './types.ts';

/**
 * Beziehung von Leistung A zu Leistung B (aus Sicht von A).
 *
 * - `vorrang`: A geht vor B. Reicht A (ggf. mit anderen vorrangigen Leistungen),
 *   entfällt B. Beide gleichzeitig gibt es nicht. Gegenstück: `nachrang`.
 * - `schliesst_aus`: A und B gibt es nie gleichzeitig (symmetrisch).
 * - `ergaenzt`: A und B können zusammen bezogen werden (symmetrisch).
 * - `basis_fuer`: Wer A bekommt, kann B bekommen. Gegenstück: `braucht_basis`.
 */
export type Beziehung = 'vorrang' | 'nachrang' | 'schliesst_aus' | 'ergaenzt' | 'basis_fuer' | 'braucht_basis';

export interface Wechselwirkung {
  readonly beziehung: Beziehung;
  readonly grund: Message;
  readonly quellen: readonly string[];
}

/**
 * Wechselwirkungs-Matrix. Der Typ erzwingt, dass jede Leistung gegen JEDE
 * andere eingetragen ist: Kommt eine neue Leistung dazu, bricht der Build,
 * bis alle Paare beschrieben sind.
 */
export type Matrix = { readonly [A in BenefitId]: { readonly [B in Exclude<BenefitId, A>]: Wechselwirkung } };

export const GEGENSTUECK: Record<Beziehung, Beziehung> = {
  vorrang: 'nachrang',
  nachrang: 'vorrang',
  schliesst_aus: 'schliesst_aus',
  ergaenzt: 'ergaenzt',
  basis_fuer: 'braucht_basis',
  braucht_basis: 'basis_fuer',
};

export const MATRIX: Matrix = {
  wohngeld: {
    kinderzuschlag: { beziehung: 'ergaenzt', grund: { key: 'matrix.wohngeld.kinderzuschlag' }, quellen: ['bkgg_6a'] },
    bildung_teilhabe: { beziehung: 'basis_fuer', grund: { key: 'matrix.basisBuT' }, quellen: ['bkgg_6b'] },
    grundsicherung: { beziehung: 'vorrang', grund: { key: 'matrix.wohngeld.grundsicherung' }, quellen: ['wogg_7', 'sgb2_12a'] },
  },
  kinderzuschlag: {
    wohngeld: { beziehung: 'ergaenzt', grund: { key: 'matrix.wohngeld.kinderzuschlag' }, quellen: ['bkgg_6a'] },
    bildung_teilhabe: { beziehung: 'basis_fuer', grund: { key: 'matrix.basisBuT' }, quellen: ['bkgg_6b'] },
    grundsicherung: { beziehung: 'vorrang', grund: { key: 'matrix.kinderzuschlag.grundsicherung' }, quellen: ['bkgg_6a', 'sgb2_12a'] },
  },
  grundsicherung: {
    wohngeld: { beziehung: 'nachrang', grund: { key: 'matrix.wohngeld.grundsicherung' }, quellen: ['wogg_7', 'sgb2_12a'] },
    kinderzuschlag: { beziehung: 'nachrang', grund: { key: 'matrix.kinderzuschlag.grundsicherung' }, quellen: ['bkgg_6a', 'sgb2_12a'] },
    bildung_teilhabe: { beziehung: 'basis_fuer', grund: { key: 'matrix.basisBuT' }, quellen: ['sgb2_28'] },
  },
  bildung_teilhabe: {
    wohngeld: { beziehung: 'braucht_basis', grund: { key: 'matrix.basisBuT' }, quellen: ['bkgg_6b'] },
    kinderzuschlag: { beziehung: 'braucht_basis', grund: { key: 'matrix.basisBuT' }, quellen: ['bkgg_6b'] },
    grundsicherung: { beziehung: 'braucht_basis', grund: { key: 'matrix.basisBuT' }, quellen: ['sgb2_28'] },
  },
};

export function beziehung(a: BenefitId, b: BenefitId): Wechselwirkung | undefined {
  if (a === b) return undefined;
  return (MATRIX[a] as Partial<Record<BenefitId, Wechselwirkung>>)[b];
}

const aktiv = (s: Status): boolean => s === 'wahrscheinlich' || s === 'moeglich';
const betragOderNull = (t: Teilergebnis): Range => (aktiv(t.status) && t.betrag ? t.betrag : { min: 0, max: 0 });

function setze(t: Teilergebnis, status: Status, msg: Message, quellen: readonly string[]): void {
  t.status = status;
  t.wechselwirkungen.push(msg);
  for (const q of quellen) if (!t.quellen.includes(q)) t.quellen.push(q);
}

function hinweis(t: Teilergebnis, msg: Message, quellen: readonly string[]): void {
  setze(t, t.status, msg, quellen);
}

export interface Zwischenergebnisse {
  wohngeld: Teilergebnis;
  kinderzuschlag: Teilergebnis;
  grundsicherung: Teilergebnis;
  kiz?: KizRechnung | undefined;
  gs?: GrundsicherungRechnung | undefined;
  /** Grundsicherung scheidet unabhängig vom Einkommen aus (Vermögen, Studium). */
  gsAusschluss?: GrundsicherungAusschluss | undefined;
}

/** Anteil des Bedarfs, den Einkommen (ohne Freibeträge) + Wohngeld mindestens decken muss, damit Wohngeld plausibel bleibt. */
const PLAUSIBILITAET = 0.8;

/**
 * Zentrale Wechselwirkungs-Prüfung zwischen Wohngeld, Kinderzuschlag und
 * Grundsicherung (Vorrangprüfung nach § 12a SGB II, § 7 WoGG, § 6a BKGG).
 *
 * Idee: Reichen Einkommen + Wohngeld + Kinderzuschlag, um den Bedarf zu
 * decken, gehen diese vor. Reichen sie nicht, kommt Grundsicherung in Frage.
 * Wohngeld wird dabei nur verdrängt, wenn Grundsicherung selbst in Frage
 * kommt und das Geld auch ohne Erwerbsfreibeträge klar nicht reicht.
 */
export function vorrangPruefung(rs: RuleSet, a: Answers, z: Zwischenergebnisse): void {
  const { wohngeld: wg, kinderzuschlag: kiz, grundsicherung: gs } = z;
  const r = z.gs;
  if (!r || gs.status === 'unklar') return;

  const quellenWG = MATRIX.wohngeld.grundsicherung.quellen;
  const quellenKiz = MATRIX.kinderzuschlag.grundsicherung.quellen;
  const bezug = a.bezugGrundsicherung === 'ja';

  // 1. Grundsicherung scheidet aus anderen Gründen aus → sie verdrängt nichts.
  if (z.gsAusschluss) {
    if (r.luecke.max > 0) {
      for (const t of [wg, kiz]) {
        if (!aktiv(t.status)) continue;
        setze(t, deckeln(t.status, 'moeglich'), { key: 'ww.plausibilitaet' }, ['wogg_21_verm']);
        t.einschaetzung = true;
      }
    }
    return;
  }

  // 2. Eigenes Einkommen reicht schon ohne Wohngeld/KiZ.
  if (r.luecke.max <= 0) {
    if (bezug) {
      gs.status = 'moeglich';
      gs.einschaetzung = true;
      hinweis(gs, { key: 'ww.bezugTrotzDeckung' }, []);
      if (aktiv(wg.status)) hinweis(wg, MATRIX.wohngeld.grundsicherung.grund, quellenWG);
      if (aktiv(kiz.status)) hinweis(kiz, MATRIX.kinderzuschlag.grundsicherung.grund, quellenKiz);
    }
    return;
  }

  // 3. Wohngeld/Lastenzuschuss nicht berechnet → abhängige Entscheidungen nur als Einschätzung.
  if (wg.status === 'unklar') {
    if (aktiv(kiz.status)) {
      setze(kiz, deckeln(kiz.status, 'moeglich'), { key: 'ww.wohngeldUnklar' }, quellenKiz);
      kiz.einschaetzung = true;
    }
    setze(gs, deckeln(gs.status, 'moeglich'), { key: 'ww.wohngeldUnklar' }, quellenWG);
    return;
  }

  const wgB = betragOderNull(wg);
  const kizB = betragOderNull(kiz);
  // Lücke nach Wohngeld und KiZ.
  const restMax = r.luecke.max - wgB.min - kizB.min;
  const restMin = r.luecke.min - wgB.max - kizB.max;
  const vorrangAktiv = aktiv(wg.status) || aktiv(kiz.status);

  // 4. Wohngeld/KiZ schließen die Lücke sicher → keine Grundsicherung.
  if (vorrangAktiv && restMax <= 0) {
    setze(gs, 'eher_nicht', { key: bezug ? 'ww.vorrangReichtBeiBezug' : 'ww.vorrangReicht' }, [...quellenWG, ...quellenKiz]);
    delete gs.betrag;
    gs.gruende = gs.gruende.map((g) => (g.key === 'gs.luecke' ? { ...g, key: 'gs.lueckeOhneVorrang' } : g));
    if (aktiv(wg.status)) hinweis(wg, { key: 'ww.verhindertGrundsicherung' }, quellenWG);
    if (aktiv(kiz.status)) hinweis(kiz, { key: 'ww.verhindertGrundsicherung' }, quellenKiz);
    return;
  }

  // 5. Erweiterter Zugang zum KiZ (§ 6a Abs. 1a BKGG): höchstens 100 € fehlen, kein laufender Bezug.
  const erweiterterZugang =
    !bezug &&
    z.kiz !== undefined &&
    aktiv(kiz.status) &&
    restMin > 0 &&
    restMax <= rs.kinderzuschlag.erweiterterZugangGrenze.wert &&
    z.kiz.freibetraege >= rs.kinderzuschlag.erweiterterZugangGrenze.wert;
  if (erweiterterZugang) {
    setze(kiz, deckeln(kiz.status, 'moeglich'), { key: 'ww.erweiterterZugang', params: { grenze: rs.kinderzuschlag.erweiterterZugangGrenze.wert } }, quellenKiz);
    kiz.einschaetzung = true;
    if (aktiv(wg.status)) {
      setze(wg, deckeln(wg.status, 'moeglich'), { key: 'ww.wahlrecht' }, quellenWG);
      wg.einschaetzung = true;
    }
    setze(gs, deckeln(gs.status, 'moeglich'), { key: 'ww.wahlrecht' }, quellenKiz);
    return;
  }

  // 6. Auch mit Wohngeld + KiZ bleibt sicher eine Lücke.
  if (!vorrangAktiv || restMin > 0) {
    // KiZ setzt voraus, dass der Bedarf gedeckt ist (§ 6a Abs. 1 Nr. 3 BKGG) → streng.
    if (aktiv(kiz.status)) {
      setze(kiz, 'eher_nicht', { key: 'ww.kizReichtNicht' }, quellenKiz);
      delete kiz.betrag;
    }
    // Wohngeld: Die Lücke entsteht oft nur durch Erwerbsfreibeträge. Deckt das Einkommen
    // ohne Freibeträge plus Wohngeld den Bedarf weitgehend, bleibt Wohngeld eine Option.
    const plausibel = aktiv(wg.status) && r.einkommenOhneFreibetrag.max + wgB.max >= PLAUSIBILITAET * r.bedarf;
    if (plausibel) {
      setze(wg, deckeln(wg.status, 'moeglich'), { key: 'ww.wahlrechtWohngeld' }, quellenWG);
      wg.einschaetzung = true;
      hinweis(gs, { key: 'ww.wahlrechtWohngeld' }, quellenWG);
      return;
    }
    if (aktiv(wg.status)) {
      setze(wg, 'eher_nicht', { key: 'ww.grundsicherungStattWohngeld' }, quellenWG);
      delete wg.betrag;
    }
    if (vorrangAktiv) hinweis(gs, { key: 'ww.vorrangReichtNicht', params: { rest: euro(restMin) } }, [...quellenWG, ...quellenKiz]);
    if (bezug && gs.status === 'moeglich') {
      gs.status = 'wahrscheinlich';
      gs.einschaetzung = false;
      gs.gruende.push({ key: 'gs.bereitsBezug' });
    }
    return;
  }

  // 7. Grenzfall: Je nach genauen Zahlen reicht es knapp oder knapp nicht.
  for (const t of [wg, kiz]) {
    if (aktiv(t.status)) {
      setze(t, deckeln(t.status, 'moeglich'), { key: 'ww.knapp' }, t === wg ? quellenWG : quellenKiz);
      t.einschaetzung = true;
    }
  }
  setze(gs, deckeln(gs.status, 'moeglich'), { key: 'ww.knapp' }, [...quellenWG, ...quellenKiz]);
}

/** Kinder, für die Bildung und Teilhabe in Frage kommt (unter 25, nicht ohne Schule/Kita ab 18). */
function butKinder(rs: RuleSet, a: Answers) {
  const bt = rs.bildungTeilhabe;
  // Unter 18 immer; 18–24 nur als Schülerin/Schüler (Schulbedarf, Mittagessen, Lernförderung).
  const kinder = a.kinder.filter((k) => k.alter < 18 || (k.alter < bt.altersgrenze.wert && (k.betreuung === 'schule' || k.betreuung === undefined)));
  const teilhabe = kinder.filter((k) => k.alter < bt.altersgrenzeTeilhabe.wert).length;
  const schule = kinder.filter((k) => k.betreuung === 'schule' || (k.betreuung === undefined && k.alter >= 6)).length;
  const unklar = kinder.some((k) => k.alter >= 18 && k.betreuung === undefined);
  return { anzahl: kinder.length, teilhabe, schule, unklar };
}

/** Bildung und Teilhabe hängt von den anderen Leistungen ab (nach der Vorrangprüfung). */
export function pruefeBildungTeilhabe(rs: RuleSet, a: Answers, z: Zwischenergebnisse): Teilergebnis {
  const t = neuesTeilergebnis('bildung_teilhabe');
  const bt = rs.bildungTeilhabe;
  t.quellen.push('sgb2_28', 'bkgg_6b');
  const k = butKinder(rs, a);
  if (k.anzahl === 0) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'but.keineKinder' });
    return t;
  }
  const monat = k.teilhabe * bt.teilhabeMonat.wert + (k.schule * bt.schulbedarfJahr.wert) / 12;
  const betrag = monat > 0 ? { min: 0, max: euro(monat) } : undefined;
  if (k.unklar) {
    t.annahmen.push({ key: 'annahme.volljaehrigSchule' });
    t.einschaetzung = true;
  }
  if (a.kinder.some((c) => c.betreuung === undefined)) t.offeneFragen.push('betreuung');

  const basen: BenefitId[] = ['grundsicherung', 'kinderzuschlag', 'wohngeld'];
  const kandidaten = basen
    .map((id) => z[id as 'grundsicherung' | 'kinderzuschlag' | 'wohngeld'])
    .filter((b) => aktiv(b.status))
    .sort((x, y) => staerke(y.status) - staerke(x.status) || Number(x.einschaetzung) - Number(y.einschaetzung));
  const beste = kandidaten[0];

  if (beste) {
    t.status = beste.status;
    t.einschaetzung ||= beste.einschaetzung;
    if (betrag) t.betrag = betrag;
    t.gruende.push({ key: 'but.ueber', params: { basis: beste.id } });
    t.wechselwirkungen.push(MATRIX.bildung_teilhabe[beste.id as Exclude<BenefitId, 'bildung_teilhabe'>].grund);
    for (const q of MATRIX.bildung_teilhabe[beste.id as Exclude<BenefitId, 'bildung_teilhabe'>].quellen) if (!t.quellen.includes(q)) t.quellen.push(q);
    return t;
  }

  if ([z.wohngeld, z.kinderzuschlag, z.grundsicherung].some((b) => b.status === 'unklar')) {
    t.status = 'unklar';
    t.gruende.push({ key: 'but.basisUnklar' });
    return t;
  }

  // Best Guess: Einkommen deckt den Bedarf, aber nicht zusätzlich die BuT-Bedarfe.
  const r = z.gs;
  if (r && !z.gsAusschluss && r.luecke.max <= 0 && r.luecke.max > -monat) {
    t.status = 'moeglich';
    t.einschaetzung = true;
    if (betrag) t.betrag = betrag;
    t.gruende.push({ key: 'but.nurBuT' });
    return t;
  }
  t.status = 'eher_nicht';
  t.gruende.push({ key: 'but.keineBasis' });
  return t;
}
