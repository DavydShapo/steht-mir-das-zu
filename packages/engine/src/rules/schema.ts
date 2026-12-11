import type { IsoDate, Message, RuleLevel, Source } from '../types.ts';

/** Ein Regelwert mit Verweis auf seine Quelle. */
export interface Param<T> {
  readonly wert: T;
  /** id einer Quelle aus `RuleSet.quellen`. */
  readonly quelle: string;
}

/** Tabelle nach Haushaltsgröße 1–5 plus Mehrbetrag je weiterer Person. */
export interface PersonenTabelle {
  readonly bisFuenf: readonly [number, number, number, number, number];
  readonly jeWeitere: number;
}

export interface WohngeldRegeln {
  /** Höchstbeträge nach Mietenstufe I–VII (Index 0–6). */
  readonly hoechstbetraege: Param<readonly PersonenTabelle[]>;
  readonly klimakomponente: Param<PersonenTabelle>;
  readonly heizkostenentlastung: Param<PersonenTabelle>;
  /** Koeffizienten a, b, c für 1–12 Haushaltsmitglieder (Index 0–11). */
  readonly koeffizienten: Param<readonly { readonly a: number; readonly b: number; readonly c: number }[]>;
  readonly mindestMiete: Param<readonly number[]>;
  readonly mindestEinkommen: Param<readonly number[]>;
  readonly zuschlagAb13: Param<number>;
  readonly faktor: Param<number>;
  /** Wohngeld unter diesem Betrag wird nicht gezahlt. */
  readonly bagatellgrenze: Param<number>;
  readonly werbungskostenErwerbJahr: Param<number>;
  readonly werbungskostenRenteJahr: Param<number>;
  /** Prozent je Abzugsart (Steuer, KV/PV, RV). */
  readonly pauschalabzugProzent: Param<number>;
  readonly minijobGrenze: Param<number>;
  /** Bis zu diesem Monatsbrutto fällt bei Ledigen meist keine Lohnsteuer an (Näherung). */
  readonly lohnsteuerfreiBis: Param<number>;
  readonly freibetragAlleinerziehendJahr: Param<number>;
  readonly freibetragSchwerbehindertJahr: Param<number>;
}

export interface KinderzuschlagRegeln {
  readonly hoechstbetragJeKind: Param<number>;
  readonly mindesteinkommenPaar: Param<number>;
  readonly mindesteinkommenAllein: Param<number>;
  /** Anteil des übersteigenden Einkommens, der den KiZ mindert. */
  readonly minderungsquote: Param<number>;
  /** Wohnkostenanteil der Eltern in Prozent nach Kinderzahl 1–10 (Index 0–9). */
  readonly wohnanteilAllein: Param<readonly number[]>;
  readonly wohnanteilPaar: Param<readonly number[]>;
  readonly erweiterterZugangGrenze: Param<number>;
  readonly altersgrenze: Param<number>;
}

export interface GrundsicherungRegeln {
  readonly regelbedarfAllein: Param<number>;
  readonly regelbedarfPartner: Param<number>;
  readonly regelbedarf18bis24: Param<number>;
  readonly regelbedarf14bis17: Param<number>;
  readonly regelbedarf6bis13: Param<number>;
  readonly regelbedarf0bis5: Param<number>;
  /** Freibetragsstufen für Erwerbseinkommen: [bis, Prozent frei]. */
  readonly grundfreibetrag: Param<number>;
  readonly freibetragStufen: Param<readonly { readonly bis: number; readonly prozent: number }[]>;
  readonly freibetragObergrenzeOhneKind: Param<number>;
  readonly freibetragObergrenzeMitKind: Param<number>;
  readonly versicherungspauschale: Param<number>;
  /** Obergrenze des Übergangsbereichs (Midijob) für die Netto-Schätzung. */
  readonly midijobGrenze: Param<number>;
  /** Beitragsanteil Kranken-/Pflegeversicherung auf Renten in Prozent (Näherung). */
  readonly renteKvPvProzent: Param<number>;
  /** Vermögensfreibetrag (vereinfacht, je Person) – nur zur Anzeige. */

  readonly kindergeld: Param<number>;
  readonly regelaltersgrenze: Param<number>;
  /** Mehrbedarf Alleinerziehende in Prozent des Regelbedarfs. */
  readonly mehrbedarfAE36: Param<number>;
  readonly mehrbedarfAEjeKind: Param<number>;
  readonly mehrbedarfAEmax: Param<number>;
}

export interface BildungTeilhabeRegeln {
  readonly schulbedarfJahr: Param<number>;
  readonly teilhabeMonat: Param<number>;
  readonly altersgrenze: Param<number>;
  readonly altersgrenzeTeilhabe: Param<number>;
}

/** Ein Ort im Regel-Baum. Werte überschreiben die der übergeordneten Ebene. */
export interface OrtsEbene {
  readonly id: string;
  readonly level: RuleLevel;
  readonly name: string;
  /** id der übergeordneten Ebene (Land für Kommune, `bund` für Land). */
  readonly parent: string;
  /** Postleitzahl-Bereiche (inklusive). Näherung, wird dem Nutzer zur Bestätigung gezeigt. */
  readonly plz?: readonly (readonly [string, string])[];
  readonly werte: OrtsWerte;
}

export interface OrtsWerte {
  readonly mietstufe?: Param<number>;
  /** Link zur Wohngeldstelle oder zum Online-Antrag. */
  readonly wohngeldAntrag?: Param<string>;
  /** Link zur Stelle für Bildung und Teilhabe. */
  readonly butAntrag?: Param<string>;
}

export interface RuleSet {
  readonly id: string;
  readonly titel: string;
  readonly gueltigAb: IsoDate;
  readonly gueltigBis: IsoDate;
  readonly hinweise: readonly Message[];
  readonly quellen: Readonly<Record<string, Source>>;
  readonly wohngeld: WohngeldRegeln;
  readonly kinderzuschlag: KinderzuschlagRegeln;
  readonly grundsicherung: GrundsicherungRegeln;
  readonly bildungTeilhabe: BildungTeilhabeRegeln;
  readonly orte: readonly OrtsEbene[];
}

// ---------------------------------------------------------------------------
// Validierung (ohne Abhängigkeiten)
// ---------------------------------------------------------------------------

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function isParam(v: unknown): v is Param<unknown> {
  return typeof v === 'object' && v !== null && 'wert' in v && 'quelle' in v;
}

/** Sammelt alle `Param`-Werte mit Pfad. */
function collectParams(node: unknown, path: string, out: { path: string; param: Param<unknown> }[]): void {
  if (isParam(node)) {
    out.push({ path, param: node });
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((child, i) => collectParams(child, `${path}[${i}]`, out));
    return;
  }
  if (typeof node === 'object' && node !== null) {
    for (const [k, child] of Object.entries(node)) collectParams(child, path ? `${path}.${k}` : k, out);
  }
}

function checkNumbers(values: readonly number[], path: string, errors: string[]): void {
  values.forEach((n, i) => {
    if (!Number.isFinite(n)) errors.push(`${path}[${i}] ist keine endliche Zahl`);
  });
}

function nonDecreasing(values: readonly number[]): boolean {
  return values.every((v, i) => i === 0 || v >= (values[i - 1] ?? -Infinity));
}

/**
 * Prüft ein Regelwerk. Liefert eine Liste von Fehlern (leer = gültig).
 * Wird in den Tests für jedes Regelwerk ausgeführt; ein Fehler bricht den Build.
 */
export function validateRuleSet(rs: RuleSet): string[] {
  const errors: string[] = [];
  if (!ISO.test(rs.gueltigAb) || !ISO.test(rs.gueltigBis)) errors.push('gueltigAb/gueltigBis kein ISO-Datum');
  if (rs.gueltigAb > rs.gueltigBis) errors.push('gueltigAb liegt nach gueltigBis');

  for (const [id, s] of Object.entries(rs.quellen)) {
    if (s.id !== id) errors.push(`Quelle ${id}: id stimmt nicht mit Schlüssel überein`);
    if (!s.url.startsWith('https://')) errors.push(`Quelle ${id}: URL muss mit https:// beginnen`);
    if (!ISO.test(s.gueltigAb)) errors.push(`Quelle ${id}: gueltigAb kein ISO-Datum`);
    if (!ISO.test(s.geprueftAm)) errors.push(`Quelle ${id}: geprueftAm kein ISO-Datum`);
    if (s.gueltigAb > rs.gueltigBis) errors.push(`Quelle ${id}: gilt erst nach Ende des Regelwerks`);
    if (!s.title.trim()) errors.push(`Quelle ${id}: Titel fehlt`);
  }

  const params: { path: string; param: Param<unknown> }[] = [];
  collectParams({ wohngeld: rs.wohngeld, kinderzuschlag: rs.kinderzuschlag, grundsicherung: rs.grundsicherung, bildungTeilhabe: rs.bildungTeilhabe }, '', params);
  rs.orte.forEach((o) => collectParams(o.werte, `orte.${o.id}`, params));
  for (const { path, param } of params) {
    if (!(param.quelle in rs.quellen)) errors.push(`${path}: unbekannte Quelle "${param.quelle}"`);
    if (typeof param.wert === 'number' && (!Number.isFinite(param.wert) || param.wert < 0)) {
      errors.push(`${path}: Zahl muss endlich und ≥ 0 sein`);
    }
  }

  const wg = rs.wohngeld;
  if (wg.hoechstbetraege.wert.length !== 7) errors.push('wohngeld.hoechstbetraege: genau 7 Mietenstufen erwartet');
  wg.hoechstbetraege.wert.forEach((t, i) => {
    checkNumbers(t.bisFuenf, `wohngeld.hoechstbetraege[${i}]`, errors);
    if (!nonDecreasing(t.bisFuenf)) errors.push(`wohngeld.hoechstbetraege[${i}]: muss mit Haushaltsgröße steigen`);
  });
  for (let p = 0; p < 5; p++) {
    const col = wg.hoechstbetraege.wert.map((t) => t.bisFuenf[p] ?? NaN);
    if (!nonDecreasing(col)) errors.push(`wohngeld.hoechstbetraege: Personen ${p + 1} muss mit Mietenstufe steigen`);
  }
  if (wg.koeffizienten.wert.length !== 12) errors.push('wohngeld.koeffizienten: genau 12 Einträge erwartet');
  if (wg.mindestMiete.wert.length !== 12) errors.push('wohngeld.mindestMiete: genau 12 Einträge erwartet');
  if (wg.mindestEinkommen.wert.length !== 12) errors.push('wohngeld.mindestEinkommen: genau 12 Einträge erwartet');

  const kiz = rs.kinderzuschlag;
  for (const [name, p] of [['wohnanteilAllein', kiz.wohnanteilAllein], ['wohnanteilPaar', kiz.wohnanteilPaar]] as const) {
    if (p.wert.length !== 10) errors.push(`kinderzuschlag.${name}: genau 10 Einträge erwartet`);
    if (p.wert.some((v) => v <= 0 || v > 100)) errors.push(`kinderzuschlag.${name}: Prozentwerte zwischen 0 und 100`);
    if (nonDecreasing([...p.wert].reverse()) === false) errors.push(`kinderzuschlag.${name}: muss mit Kinderzahl fallen`);
  }
  if (kiz.minderungsquote.wert <= 0 || kiz.minderungsquote.wert > 1) errors.push('kinderzuschlag.minderungsquote: zwischen 0 und 1');

  const ids = new Set<string>();
  for (const o of rs.orte) {
    if (ids.has(o.id)) errors.push(`orte: doppelte id ${o.id}`);
    ids.add(o.id);
  }
  for (const o of rs.orte) {
    if (o.parent !== 'bund' && !ids.has(o.parent)) errors.push(`orte.${o.id}: unbekannte übergeordnete Ebene ${o.parent}`);
    const st = o.werte.mietstufe?.wert;
    if (st !== undefined && (!Number.isInteger(st) || st < 1 || st > 7)) errors.push(`orte.${o.id}: Mietenstufe 1–7`);
    for (const [from, to] of o.plz ?? []) {
      if (!/^\d{5}$/.test(from) || !/^\d{5}$/.test(to) || from > to) errors.push(`orte.${o.id}: ungültiger PLZ-Bereich ${from}–${to}`);
    }
  }
  return errors;
}

/** Jüngstes Prüfdatum aller Quellen = „Regelstand“. */
export function regelstand(rs: RuleSet): IsoDate {
  return Object.values(rs.quellen).reduce((max, s) => (s.geprueftAm > max ? s.geprueftAm : max), '0000-00-00');
}
