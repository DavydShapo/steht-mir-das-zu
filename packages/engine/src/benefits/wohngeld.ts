import { istAlleinerziehend, num, personenImHaushalt, personenWert } from '../household.ts';
import type { RuleSet } from '../rules/schema.ts';
import { euro, neuesTeilergebnis, type Teilergebnis } from '../status.ts';
import type { Adult, Answers, LocationInfo } from '../types.ts';

const r10 = (x: number): number => Math.round(x * 1e10) / 1e10;

export interface WohngeldEingabe {
  readonly personen: number;
  readonly mietstufe: number;
  /** Bruttokaltmiete pro Monat. */
  readonly miete: number;
  /** Gesamteinkommen pro Jahr nach Abzügen und Freibeträgen (§§ 13–17 WoGG). */
  readonly jahreseinkommen: number;
}

export interface WohngeldRechnung {
  /** Zu berücksichtigende Miete M (nach Höchstbetrag, inkl. Heizkostenentlastung, Mindestwert). */
  readonly M: number;
  /** Monatliches Gesamteinkommen Y (mit Mindestwert). */
  readonly Y: number;
  readonly hoechstbetrag: number;
  /** Gerundetes Wohngeld nach § 19 / Anlage 3, vor der Bagatellgrenze. */
  readonly roh: number;
  /** Ausgezahltes Wohngeld (0 unter der Bagatellgrenze). */
  readonly wohngeld: number;
}

/**
 * Wohngeldformel nach § 19 WoGG und Anlage 3:
 * W = 1,15 · (M − (a + b·M + c·Y) · Y), auf volle Euro gerundet.
 */
export function berechneWohngeld(rs: RuleSet, e: WohngeldEingabe): WohngeldRechnung {
  const wg = rs.wohngeld;
  const n = Math.max(1, Math.floor(e.personen));
  const nFormel = Math.min(n, 12);
  const stufe = wg.hoechstbetraege.wert[Math.min(7, Math.max(1, e.mietstufe)) - 1];
  if (!stufe) throw new Error(`Unbekannte Mietenstufe ${e.mietstufe}`);

  const hoechst = personenWert(stufe, n) + personenWert(wg.klimakomponente.wert, n);
  const heiz = personenWert(wg.heizkostenentlastung.wert, n);
  const mRoh = Math.min(Math.max(0, e.miete), hoechst) + heiz;
  const M = Math.max(mRoh, wg.mindestMiete.wert[nFormel - 1] ?? 0);
  const Y = Math.max(Math.max(0, e.jahreseinkommen) / 12, wg.mindestEinkommen.wert[nFormel - 1] ?? 0);

  const k = wg.koeffizienten.wert[nFormel - 1];
  if (!k) throw new Error('Koeffizienten fehlen');
  const z1 = r10(k.a + r10(k.b * M) + r10(k.c * Y));
  const z2 = r10(z1 * Y);
  const z3 = r10(M - z2);
  const z4 = r10(wg.faktor.wert * z3);
  let roh = Math.max(0, Math.round(z4));
  if (n > 12 && roh > 0) roh = Math.min(roh + (n - 12) * wg.zuschlagAb13.wert, M);
  const wohngeld = roh < wg.bagatellgrenze.wert ? 0 : roh;
  return { M, Y, hoechstbetrag: hoechst, roh, wohngeld };
}

/**
 * Jahreseinkommen einer erwachsenen Person nach WoGG (vereinfacht):
 * Werbungskosten-Pauschbeträge, dann je 10 % Abzug für Steuern, KV/PV, RV.
 */
export function wohngeldEinkommenPerson(rs: RuleSet, p: Adult): { jahr: number; abzugProzent: number } {
  const wg = rs.wohngeld;
  const erwerbJahr = num(p.erwerbBrutto) * 12;
  const renteJahr = num(p.rente) * 12;
  const einkuenfte =
    Math.max(0, erwerbJahr - wg.werbungskostenErwerbJahr.wert) +
    Math.max(0, renteJahr - wg.werbungskostenRenteJahr.wert) +
    num(p.lohnersatz) * 12 +
    num(p.sonstiges) * 12;

  const sv = num(p.erwerbBrutto) > wg.minijobGrenze.wert;
  // Lohnsteuer fällt erst oberhalb des Grundfreibetrags an (Näherung Steuerklasse I).
  const steuer = num(p.erwerbBrutto) > wg.lohnsteuerfreiBis.wert;
  const kv = sv || num(p.rente) > 0;
  const rv = num(p.erwerbBrutto) > 0;
  const abzugProzent = [steuer, kv, rv].filter(Boolean).length * wg.pauschalabzugProzent.wert;
  return { jahr: einkuenfte * (1 - abzugProzent / 100), abzugProzent };
}

/** Gesamteinkommen des Haushalts pro Jahr nach WoGG inkl. Freibeträgen. */
export function wohngeldJahreseinkommen(rs: RuleSet, a: Answers): { jahr: number; freibetraege: number } {
  const wg = rs.wohngeld;
  const erwachsene = a.erwachsene.reduce((s, p) => s + wohngeldEinkommenPerson(rs, p).jahr, 0);
  const kinder = a.kinder.reduce((s, k) => s + num(k.unterhalt) * 12, 0);
  let freibetraege = 0;
  if (istAlleinerziehend(a)) freibetraege += wg.freibetragAlleinerziehendJahr.wert;
  freibetraege += a.erwachsene.filter((e) => e.schwerbehindert).length * wg.freibetragSchwerbehindertJahr.wert;
  return { jahr: Math.max(0, erwachsene + kinder - freibetraege), freibetraege };
}

const SCHWELLE_WAHRSCHEINLICH = 25;

/** Bewertet Wohngeld für sich allein (ohne Wechselwirkungen). */
export function pruefeWohngeld(rs: RuleSet, a: Answers, ort: LocationInfo): Teilergebnis {
  const t = neuesTeilergebnis('wohngeld');
  t.quellen.push('wogg_19', 'wogg_anlage1', 'wogg_12');

  if (a.erwachsene.length === 0) {
    t.gruende.push({ key: 'grund.angabenFehlen' });
    t.offeneFragen.push('haushalt');
    return t;
  }
  if (a.wohnform === 'eigentum') {
    t.gruende.push({ key: 'wohngeld.eigentum' });
    t.einschaetzung = true;
    return t;
  }
  if (a.wohnform === 'sonstiges') {
    t.gruende.push({ key: 'wohngeld.wohnformSonstiges' });
    return t;
  }
  if (a.kaltmiete === undefined) {
    t.gruende.push({ key: 'grund.angabenFehlen' });
    t.offeneFragen.push('kaltmiete');
    return t;
  }

  const inAusbildung = a.erwachsene.every((e) => e.ausbildung === 'studium' || e.ausbildung === 'ausbildung');
  if (inAusbildung && a.kinder.length === 0) {
    t.status = 'eher_nicht';
    t.einschaetzung = true;
    t.gruende.push({ key: 'wohngeld.ausbildungAusschluss' });
    t.quellen.push('wogg_20');
    return t;
  }

  const personen = personenImHaushalt(a);
  const { jahr, freibetraege } = wohngeldJahreseinkommen(rs, a);
  t.quellen.push('wogg_16', 'estg_9a', 'wogg_21');
  if (freibetraege > 0) t.quellen.push('wogg_17');
  if (a.erwachsene.some((e) => num(e.erwerbBrutto) > rs.wohngeld.minijobGrenze.wert && num(e.erwerbBrutto) <= rs.wohngeld.lohnsteuerfreiBis.wert)) {
    t.annahmen.push({ key: 'annahme.keineLohnsteuer' });
    t.quellen.push('estg_32a');
  }
  if (a.erwachsene.some((e) => num(e.rente) > 0)) t.annahmen.push({ key: 'annahme.grundrente' });

  const stufen = ort.mietstufe !== undefined ? [ort.mietstufe] : [1, 2, 3, 4, 5, 6, 7];
  if (ort.mietstufe === undefined) {
    t.annahmen.push({ key: 'annahme.mietstufeUnbekannt' });
    t.offeneFragen.push('mietstufe');
  } else {
    t.quellen.push('wogv_anlage');
  }
  const rechnungen = stufen.map((s) => berechneWohngeld(rs, { personen, mietstufe: s, miete: a.kaltmiete ?? 0, jahreseinkommen: jahr }));
  const betraege = rechnungen.map((r) => r.wohngeld);
  const min = Math.min(...betraege);
  const max = Math.max(...betraege);
  const ersteRechnung = rechnungen[0];

  t.betrag = { min, max };
  if (ersteRechnung && stufen.length === 1) {
    t.gruende.push({
      key: 'wohngeld.rechnung',
      params: { miete: euro(ersteRechnung.M), einkommen: euro(ersteRechnung.Y), personen, stufe: stufen[0] ?? 0 },
    });
    if ((a.kaltmiete ?? 0) > ersteRechnung.hoechstbetrag) {
      t.gruende.push({ key: 'wohngeld.ueberHoechstbetrag', params: { hoechstbetrag: euro(ersteRechnung.hoechstbetrag) } });
    }
  }
  if (freibetraege > 0) t.gruende.push({ key: 'wohngeld.freibetraege', params: { betrag: euro(freibetraege) } });

  if (max < rs.wohngeld.bagatellgrenze.wert) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'wohngeld.zuViel', params: { grenze: rs.wohngeld.bagatellgrenze.wert } });
    delete t.betrag;
  } else if (min >= SCHWELLE_WAHRSCHEINLICH) {
    t.status = 'wahrscheinlich';
    t.gruende.push({ key: 'wohngeld.anspruch', params: { betragMin: euro(min), betragMax: euro(max) } });
  } else {
    t.status = 'moeglich';
    t.gruende.push({ key: min === max ? 'wohngeld.knapp' : 'wohngeld.abhaengigVonMietstufe', params: { betragMin: euro(min), betragMax: euro(max) } });
    if (min < rs.wohngeld.bagatellgrenze.wert && stufen.length > 1) t.einschaetzung = true;
  }

  if (a.kinder.some((k) => k.alter < 25) && !a.kinder.some((k) => k.unterhalt !== undefined)) t.offeneFragen.push('unterhalt');
  if (!a.erwachsene.some((e) => e.schwerbehindert !== undefined)) t.offeneFragen.push('schwerbehinderung');
  return t;
}
