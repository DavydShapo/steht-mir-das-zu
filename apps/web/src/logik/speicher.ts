import type { QuestionId } from '@smdz/engine';
import { FRAGEN } from '@smdz/engine';
import { istUiSprache, type UiSprache } from '../i18n/index.ts';
import { istPhase, type Phase } from './ablauf.ts';
import { leererEntwurf, leeresKind, leerePerson, MAX_KINDER, type Entwurf, type KindEntwurf, type PersonEntwurf } from './entwurf.ts';

/**
 * Lokaler Speicher – NUR wenn die Person „Auf diesem Gerät merken“ anhakt.
 * Nichts verlässt den Browser.
 */
export const SPEICHER_SCHLUESSEL = 'smdz:v1';

export type Theme = 'system' | 'hell' | 'dunkel';

export interface Gespeichert {
  readonly version: 1;
  /** ISO-Zeitpunkt der letzten Speicherung. */
  readonly gespeichertAm: string;
  readonly sprache: UiSprache;
  readonly theme: Theme;
  readonly entwurf: Entwurf;
  readonly phase: Phase;
  readonly vertiefung: readonly QuestionId[];
}

/** Teilmenge von `Storage` – erlaubt Tests ohne Browser. */
export type Ablage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function speichere(ablage: Ablage, daten: Gespeichert): boolean {
  try {
    ablage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(daten));
    return true;
  } catch {
    return false; // z. B. privater Modus oder voll
  }
}

export function loesche(ablage: Ablage): void {
  try {
    ablage.removeItem(SPEICHER_SCHLUESSEL);
  } catch {
    // nichts zu tun
  }
}

export function lade(ablage: Ablage): Gespeichert | undefined {
  let roh: string | null;
  try {
    roh = ablage.getItem(SPEICHER_SCHLUESSEL);
  } catch {
    return undefined;
  }
  if (!roh) return undefined;
  try {
    return bereinige(JSON.parse(roh) as unknown);
  } catch {
    return undefined;
  }
}

// --- Bereinigen: nur bekannte Felder mit passendem Typ übernehmen ---------

type Roh = Record<string, unknown>;
const istObjekt = (x: unknown): x is Roh => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown, fallback: string): string => (typeof x === 'string' ? x.slice(0, 40) : fallback);
function eins<T extends string>(x: unknown, erlaubt: readonly T[], fallback: T | ''): T | '' {
  return typeof x === 'string' && (erlaubt as readonly string[]).includes(x) ? (x as T) : fallback;
}

function person(x: unknown): PersonEntwurf {
  const l = leerePerson();
  if (!istObjekt(x)) return l;
  return {
    alter: str(x['alter'], l.alter),
    brutto: str(x['brutto'], l.brutto),
    netto: str(x['netto'], l.netto),
    rente: str(x['rente'], l.rente),
    lohnersatz: str(x['lohnersatz'], l.lohnersatz),
    sonstiges: str(x['sonstiges'], l.sonstiges),
    ausbildung: eins(x['ausbildung'], ['keine', 'schule', 'ausbildung', 'studium'], ''),
    schwerbehindert: eins(x['schwerbehindert'], ['ja', 'nein'], ''),
  };
}

function kind(x: unknown): KindEntwurf {
  const l = leeresKind();
  if (!istObjekt(x)) return l;
  return {
    alter: str(x['alter'], l.alter),
    unterhalt: str(x['unterhalt'], l.unterhalt),
    betreuung: eins(x['betreuung'], ['kita', 'schule', 'ausbildung', 'keine'], ''),
  };
}

export function bereinigeEntwurf(x: unknown): Entwurf {
  const l = leererEntwurf();
  if (!istObjekt(x)) return l;
  const personen = Array.isArray(x['personen']) ? x['personen'] : [];
  const kinder = Array.isArray(x['kinder']) ? x['kinder'].slice(0, MAX_KINDER) : [];
  return {
    plz: str(x['plz'], l.plz),
    gemeindeId: str(x['gemeindeId'], l.gemeindeId),
    haushalt: eins(x['haushalt'], ['allein', 'paar'], ''),
    personen: [person(personen[0]), person(personen[1])],
    kinder: kinder.map(kind),
    wohnform: eins(x['wohnform'], ['miete', 'eigentum', 'sonstiges'], ''),
    kaltmiete: str(x['kaltmiete'], l.kaltmiete),
    heizkosten: str(x['heizkosten'], l.heizkosten),
    bezug: eins(x['bezug'], ['ja', 'nein'], ''),
    vermoegen: eins(x['vermoegen'], ['ja', 'nein'], ''),
    mietstufe: eins(x['mietstufe'], ['unbekannt', '1', '2', '3', '4', '5', '6', '7'], ''),
  };
}

const FRAGE_IDS: readonly string[] = FRAGEN.map((f) => f.id);

function bereinige(x: unknown): Gespeichert | undefined {
  if (!istObjekt(x) || x['version'] !== 1) return undefined;
  const vertiefung = Array.isArray(x['vertiefung'])
    ? x['vertiefung'].filter((q): q is QuestionId => typeof q === 'string' && FRAGE_IDS.includes(q))
    : [];
  const phase = istPhase(x['phase']) ? x['phase'] : { art: 'start' as const };
  return {
    version: 1,
    gespeichertAm: str(x['gespeichertAm'], ''),
    sprache: istUiSprache(x['sprache']) ? x['sprache'] : 'de',
    theme: eins(x['theme'], ['system', 'hell', 'dunkel'], 'system') || 'system',
    entwurf: bereinigeEntwurf(x['entwurf']),
    phase,
    vertiefung,
  };
}
