import type { Adult, Answers, Ausbildung, Betreuung, Child, JaNein, Wohnform } from '@smdz/engine';

/**
 * Entwurf = Formularzustand der UI. Zahlen bleiben Text, bis sie gültig sind.
 * Daraus wird mit `zuAntworten` das Eingabeobjekt für die Engine.
 */
export interface PersonEntwurf {
  alter: string;
  brutto: string;
  netto: string;
  rente: string;
  lohnersatz: string;
  sonstiges: string;
  ausbildung: Ausbildung | '';
  schwerbehindert: JaNein | '';
}

export interface KindEntwurf {
  alter: string;
  unterhalt: string;
  betreuung: Betreuung | '';
}

export type Haushalt = 'allein' | 'paar';
/** '' = noch nicht gewählt, 'unbekannt' = Nutzer kennt sie nicht. */
export type MietstufeWahl = '' | 'unbekannt' | '1' | '2' | '3' | '4' | '5' | '6' | '7';

export interface Entwurf {
  plz: string;
  /** Bestätigte Gemeinde, 'unbekannt' oder '' (noch offen). */
  gemeindeId: string;
  haushalt: Haushalt | '';
  personen: PersonEntwurf[];
  kinder: KindEntwurf[];
  wohnform: Wohnform | '';
  kaltmiete: string;
  heizkosten: string;
  bezug: JaNein | '';
  vermoegen: JaNein | '';
  mietstufe: MietstufeWahl;
}

export const MAX_KINDER = 10;

export function leerePerson(): PersonEntwurf {
  return { alter: '', brutto: '', netto: '', rente: '', lohnersatz: '', sonstiges: '', ausbildung: '', schwerbehindert: '' };
}

export function leeresKind(): KindEntwurf {
  return { alter: '', unterhalt: '', betreuung: '' };
}

export function leererEntwurf(): Entwurf {
  return {
    plz: '',
    gemeindeId: '',
    haushalt: '',
    personen: [leerePerson(), leerePerson()],
    kinder: [],
    wohnform: '',
    kaltmiete: '',
    heizkosten: '',
    bezug: '',
    vermoegen: '',
    mietstufe: '',
  };
}

/** Anzahl der Erwachsenen laut Entwurf (ohne Antwort: 1). */
export function anzahlErwachsene(e: Entwurf): 1 | 2 {
  return e.haushalt === 'paar' ? 2 : 1;
}

/**
 * Liest einen Geldbetrag: „450“, „450,50“, „1.200,50“, „1200.50“, „450 €“.
 * Leer → undefined, ungültig → NaN.
 */
export function leseBetrag(roh: string): number | undefined {
  const s = roh.replace(/[\s\u00a0\u202f€]/g, '');
  if (s === '') return undefined;
  let normal: string;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) normal = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) normal = s.replace(/,/g, '');
  else normal = s.replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normal)) return Number.NaN;
  return Number(normal);
}

/** Ganze Zahl (Alter). Leer → undefined, ungültig → NaN. */
export function leseGanzzahl(roh: string): number | undefined {
  const s = roh.trim();
  if (s === '') return undefined;
  return /^\d{1,3}$/.test(s) ? Number(s) : Number.NaN;
}

/** Nur gültige Werte übernehmen; ungültige/leer werden weggelassen. */
function wert(roh: string, lesen: (r: string) => number | undefined): number | undefined {
  const n = lesen(roh);
  return n === undefined || Number.isNaN(n) ? undefined : n;
}

/** Fügt nur definierte Felder hinzu (passt zu `exactOptionalPropertyTypes`). */
function mitDefiniert<T extends object>(obj: { [K in keyof T]: T[K] | undefined }): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T;
}

function zuErwachsenem(p: PersonEntwurf): Adult {
  return mitDefiniert<Adult>({
    alter: wert(p.alter, leseGanzzahl),
    erwerbBrutto: wert(p.brutto, leseBetrag),
    erwerbNetto: wert(p.netto, leseBetrag),
    rente: wert(p.rente, leseBetrag),
    lohnersatz: wert(p.lohnersatz, leseBetrag),
    sonstiges: wert(p.sonstiges, leseBetrag),
    ausbildung: p.ausbildung === '' ? undefined : p.ausbildung,
    schwerbehindert: p.schwerbehindert === '' ? undefined : p.schwerbehindert === 'ja',
  });
}

function zuKind(k: KindEntwurf): Child | undefined {
  const alter = wert(k.alter, leseGanzzahl);
  if (alter === undefined) return undefined;
  return mitDefiniert<Child>({
    alter,
    unterhalt: wert(k.unterhalt, leseBetrag),
    betreuung: k.betreuung === '' ? undefined : k.betreuung,
  });
}

/** Wandelt den Entwurf in Engine-Eingaben um. Reine Übersetzung, keine Bewertung. */
export function zuAntworten(e: Entwurf): Answers {
  const plz = /^\d{5}$/.test(e.plz) ? e.plz : undefined;
  const stufe = e.mietstufe === '' || e.mietstufe === 'unbekannt' ? undefined : Number(e.mietstufe);
  return mitDefiniert<Answers>({
    plz,
    gemeindeId: e.gemeindeId === '' ? undefined : e.gemeindeId,
    mietstufeManuell: stufe,
    erwachsene: e.personen.slice(0, anzahlErwachsene(e)).map(zuErwachsenem),
    kinder: e.kinder.map(zuKind).filter((k): k is Child => k !== undefined),
    wohnform: e.wohnform === '' ? undefined : e.wohnform,
    kaltmiete: wert(e.kaltmiete, leseBetrag),
    heizkosten: wert(e.heizkosten, leseBetrag),
    bezugGrundsicherung: e.bezug === '' ? undefined : e.bezug,
    vermoegenHoch: e.vermoegen === '' ? undefined : e.vermoegen,
  });
}
