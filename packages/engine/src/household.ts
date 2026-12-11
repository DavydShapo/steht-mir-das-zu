import type { GrundsicherungRegeln, RuleSet } from './rules/schema.ts';
import type { Adult, Answers, Child, Message, Range } from './types.ts';

/** Wert aus einer Tabelle 1–5 Personen + Mehrbetrag je weiterer Person. */
export function personenWert(t: { readonly bisFuenf: readonly number[]; readonly jeWeitere: number }, personen: number): number {
  const n = Math.max(1, Math.floor(personen));
  if (n <= 5) return t.bisFuenf[n - 1] ?? 0;
  return (t.bisFuenf[4] ?? 0) + (n - 5) * t.jeWeitere;
}

export const num = (v: number | undefined): number => (v !== undefined && Number.isFinite(v) && v > 0 ? v : 0);

export const range = (min: number, max: number): Range => ({ min: Math.min(min, max), max: Math.max(min, max) });
export const punkt = (v: number): Range => ({ min: v, max: v });
export const addR = (a: Range, b: Range): Range => ({ min: a.min + b.min, max: a.max + b.max });
export const subR = (a: Range, b: Range): Range => ({ min: a.min - b.max, max: a.max - b.min });
export const mapR = (a: Range, f: (v: number) => number): Range => range(f(a.min), f(a.max));

export function personenImHaushalt(a: Answers): number {
  return a.erwachsene.length + a.kinder.length;
}

/** Alleinerziehend: genau ein Erwachsener und mindestens ein Kind unter 18. */
export function istAlleinerziehend(a: Answers): boolean {
  return a.erwachsene.length === 1 && a.kinder.some((k) => k.alter < 18);
}

/**
 * Kinder, für die wahrscheinlich Kindergeld gezahlt wird:
 * unter 18 immer, 18–24 nur in Schule oder Ausbildung.
 */
export function kindergeldKinder(kinder: readonly Child[], altersgrenze: number): { sicher: Child[]; unklar: Child[] } {
  const sicher: Child[] = [];
  const unklar: Child[] = [];
  for (const k of kinder) {
    if (k.alter < 18) sicher.push(k);
    else if (k.alter < altersgrenze) {
      if (k.betreuung === 'schule' || k.betreuung === 'ausbildung') sicher.push(k);
      else if (k.betreuung === undefined) unklar.push(k);
    }
  }
  return { sicher, unklar };
}

/**
 * Freibetrag auf Erwerbseinkommen nach § 11b Abs. 2, 3 SGB II.
 * Beispiel: 520 € brutto → 100 € + 20 % von 420 € = 184 €.
 */
export function erwerbsfreibetrag(gs: GrundsicherungRegeln, brutto: number, mitKind: boolean): number {
  if (brutto <= 0) return 0;
  const grund = gs.grundfreibetrag.wert;
  let fb = Math.min(brutto, grund);
  const obergrenze = mitKind ? gs.freibetragObergrenzeMitKind.wert : gs.freibetragObergrenzeOhneKind.wert;
  let untere = grund;
  for (const stufe of gs.freibetragStufen.wert) {
    const obere = Math.min(stufe.bis, obergrenze);
    if (brutto > untere && obere > untere) fb += ((Math.min(brutto, obere) - untere) * stufe.prozent) / 100;
    untere = Math.max(untere, obere);
  }
  return fb;
}

/**
 * Netto-Schätzung, wenn nur Brutto bekannt ist (bewusst breite Spanne):
 * Minijob = brutto, Übergangsbereich (Midijob) 80–95 %, darüber 65–85 %.
 */
export function nettoSpanne(rs: RuleSet, adult: Adult): { netto: Range; geschaetzt: boolean } {
  const brutto = num(adult.erwerbBrutto);
  if (adult.erwerbNetto !== undefined) return { netto: punkt(num(adult.erwerbNetto)), geschaetzt: false };
  if (brutto <= rs.wohngeld.minijobGrenze.wert) return { netto: punkt(brutto), geschaetzt: brutto > 0 };
  if (brutto <= rs.grundsicherung.midijobGrenze.wert) return { netto: range(brutto * 0.8, brutto * 0.95), geschaetzt: true };
  return { netto: range(brutto * 0.65, brutto * 0.85), geschaetzt: true };
}

export interface BereinigtesEinkommen {
  /** Gesamtes anrechenbares Einkommen (Erwerb nach Freibetrag + übriges). */
  readonly betrag: Range;
  /** Davon Erwerbseinkommen (nach Freibetrag). */
  readonly erwerb: Range;
  /** Davon übriges Einkommen (Rente, ALG I, Elterngeld, sonstiges). */
  readonly uebrig: number;
  /** Einkommen OHNE Erwerbsfreibetrag (Netto + übriges) – für die Plausibilität beim Wohngeld. */
  readonly ohneFreibetrag: Range;
  readonly freibetrag: number;
  readonly geschaetzt: boolean;
}

/**
 * Anrechenbares Einkommen eines Erwachsenen nach SGB II / SGB XII (vereinfacht):
 * Netto − Erwerbsfreibetrag + übriges Einkommen − Versicherungspauschale.
 * Renten werden brutto abgefragt: der Beitrag zur Kranken-/Pflegeversicherung
 * wird pauschal abgezogen.
 */
export function bereinigtesEinkommen(rs: RuleSet, adult: Adult, mitKind: boolean): BereinigtesEinkommen {
  const gs = rs.grundsicherung;
  const brutto = num(adult.erwerbBrutto);
  const { netto, geschaetzt } = nettoSpanne(rs, adult);
  const fb = erwerbsfreibetrag(gs, brutto, mitKind);
  const erwerb = mapR(netto, (n) => Math.max(0, n - fb));
  const rente = num(adult.rente) * (1 - gs.renteKvPvProzent.wert / 100);
  const roh = rente + num(adult.lohnersatz) + num(adult.sonstiges);
  const pauschale = brutto > 0 ? 0 : Math.min(roh, gs.versicherungspauschale.wert);
  const uebrig = roh - pauschale;
  return {
    betrag: addR(erwerb, punkt(uebrig)),
    erwerb,
    uebrig,
    ohneFreibetrag: addR(netto, punkt(uebrig)),
    freibetrag: fb,
    geschaetzt,
  };
}

export function bruttoEinkommenEltern(a: Answers): number {
  return a.erwachsene.reduce((s, e) => s + num(e.erwerbBrutto) + num(e.rente) + num(e.lohnersatz) + num(e.sonstiges), 0);
}

export function regelbedarfKind(gs: GrundsicherungRegeln, alter: number): number {
  if (alter >= 18) return gs.regelbedarf18bis24.wert;
  if (alter >= 14) return gs.regelbedarf14bis17.wert;
  if (alter >= 6) return gs.regelbedarf6bis13.wert;
  return gs.regelbedarf0bis5.wert;
}

export function regelbedarfEltern(gs: GrundsicherungRegeln, erwachsene: number): number {
  return erwachsene >= 2 ? gs.regelbedarfPartner.wert * erwachsene : gs.regelbedarfAllein.wert;
}

/** Mehrbedarf für Alleinerziehende nach § 21 Abs. 3 SGB II in Euro. */
export function mehrbedarfAlleinerziehend(gs: GrundsicherungRegeln, a: Answers): number {
  if (!istAlleinerziehend(a)) return 0;
  const unter7 = a.kinder.filter((k) => k.alter < 7).length;
  const unter16 = a.kinder.filter((k) => k.alter < 16).length;
  const unter18 = a.kinder.filter((k) => k.alter < 18).length;
  const variante36 = unter7 >= 1 || unter16 >= 2 ? gs.mehrbedarfAE36.wert : 0;
  const varianteJeKind = Math.min(unter18 * gs.mehrbedarfAEjeKind.wert, gs.mehrbedarfAEmax.wert);
  return (Math.max(variante36, varianteJeKind) / 100) * gs.regelbedarfAllein.wert;
}

/** Warmmiete; Heizkosten werden geschätzt, wenn sie fehlen. */
export function warmmiete(rs: RuleSet, a: Answers): { betrag: number; annahmen: Message[] } {
  const kalt = num(a.kaltmiete);
  if (a.heizkosten !== undefined) return { betrag: kalt + num(a.heizkosten), annahmen: [] };
  const heiz = personenWert(rs.wohngeld.heizkostenentlastung.wert, personenImHaushalt(a));
  return { betrag: kalt + heiz, annahmen: [{ key: 'annahme.heizkostenGeschaetzt', params: { betrag: heiz } }] };
}
