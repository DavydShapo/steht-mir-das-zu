import type { QuestionId } from '@smdz/engine';
import type { UiKey } from '../i18n/index.ts';
import { anzahlErwachsene, leseBetrag, leseGanzzahl, type Entwurf } from './entwurf.ts';

/** Ein Eingabefehler: an welchem Feld (DOM-id) und welcher Text. */
export interface Fehler {
  readonly feld: string;
  readonly key: UiKey;
}

/** Einheitliche DOM-ids für Felder – Fehler verlinken darauf. */
export const feldId = {
  plz: 'f-plz',
  ort: 'f-ort',
  haushalt: 'f-haushalt',
  wohnform: 'f-wohnform',
  kaltmiete: 'f-kaltmiete',
  heizkosten: 'f-heizkosten',
  bezug: 'f-bezug',
  vermoegen: 'f-vermoegen',
  mietstufe: 'f-mietstufe',
  kinderAnzahl: 'f-kinder-anzahl',
  person: (feld: string, i: number) => `f-${feld}-${i}`,
  kind: (feld: string, i: number) => `f-kind-${feld}-${i}`,
} as const;

export interface Kontext {
  /** Wie viele Gemeinden zur PLZ passen. */
  readonly plzTreffer: number;
}

const BETRAGSFELDER = ['brutto', 'rente', 'lohnersatz', 'sonstiges'] as const;

function betrag(roh: string, feld: string, pflicht: boolean, liste: Fehler[]): void {
  const n = leseBetrag(roh);
  if (n === undefined) {
    if (pflicht) liste.push({ feld, key: 'fehler.betragPflicht' });
  } else if (Number.isNaN(n)) liste.push({ feld, key: 'fehler.zahl' });
}

function alter(roh: string, feld: string, min: number, max: number, key: UiKey, liste: Fehler[]): void {
  const n = leseGanzzahl(roh);
  if (n === undefined || Number.isNaN(n) || n < min || n > max) liste.push({ feld, key });
}

function auswahl(wert: string, feld: string, liste: Fehler[]): void {
  if (wert === '') liste.push({ feld, key: 'fehler.auswahl' });
}

/** Prüft die Angaben einer Frage. Leere Liste = alles in Ordnung. */
export function validiere(frage: QuestionId, e: Entwurf, k: Kontext): Fehler[] {
  const f: Fehler[] = [];
  const personen = e.personen.slice(0, anzahlErwachsene(e));
  switch (frage) {
    case 'plz':
      if (!/^\d{5}$/.test(e.plz.trim())) f.push({ feld: feldId.plz, key: 'fehler.plz' });
      else if (k.plzTreffer > 0 && e.gemeindeId === '') f.push({ feld: feldId.ort, key: 'fehler.ort' });
      break;
    case 'haushalt':
      auswahl(e.haushalt, feldId.haushalt, f);
      break;
    case 'alter':
      personen.forEach((p, i) => alter(p.alter, feldId.person('alter', i), 15, 120, 'fehler.alterErwachsen', f));
      break;
    case 'kinder':
      e.kinder.forEach((c, i) => alter(c.alter, feldId.kind('alter', i), 0, 30, 'fehler.alterKind', f));
      break;
    case 'wohnform':
      auswahl(e.wohnform, feldId.wohnform, f);
      break;
    case 'kaltmiete':
      betrag(e.kaltmiete, feldId.kaltmiete, e.wohnform === 'miete' || e.wohnform === 'eigentum', f);
      break;
    case 'einkommen':
      personen.forEach((p, i) => BETRAGSFELDER.forEach((feld) => betrag(p[feld], feldId.person(feld, i), false, f)));
      break;
    case 'ausbildung':
      personen.forEach((p, i) => auswahl(p.ausbildung, feldId.person('ausbildung', i), f));
      break;
    case 'bezug':
      auswahl(e.bezug, feldId.bezug, f);
      break;
    case 'heizkosten':
      betrag(e.heizkosten, feldId.heizkosten, false, f);
      break;
    case 'netto':
      personen.forEach((p, i) => betrag(p.netto, feldId.person('netto', i), false, f));
      break;
    case 'unterhalt':
      e.kinder.forEach((c, i) => betrag(c.unterhalt, feldId.kind('unterhalt', i), false, f));
      break;
    case 'mietstufe':
    case 'betreuung':
    case 'schwerbehinderung':
    case 'vermoegen':
      // Auswahlfragen der Vertiefung sind freiwillig.
      break;
  }
  return f;
}
