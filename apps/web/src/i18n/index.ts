import { SPRACHEN, type Sprache } from '@smdz/engine';
import { de, type UiKey } from './de.ts';
import { en } from './en.ts';

export type { UiKey };

/** Alle vorgesehenen UI-Sprachen. Weitere Kataloge dürfen unvollständig sein (Rückfall: Deutsch). */
export const UI_SPRACHEN = ['de', 'en', 'tr', 'ar', 'ru', 'es', 'fr'] as const;
export type UiSprache = (typeof UI_SPRACHEN)[number];

interface SprachInfo {
  /** Name der Sprache in der Sprache selbst. */
  readonly name: string;
  readonly dir: 'ltr' | 'rtl';
  readonly locale: string;
}

export const SPRACH_INFO: Record<UiSprache, SprachInfo> = {
  de: { name: 'Deutsch', dir: 'ltr', locale: 'de-DE' },
  en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
  tr: { name: 'Türkçe', dir: 'ltr', locale: 'tr-TR' },
  ar: { name: 'العربية', dir: 'rtl', locale: 'ar' },
  ru: { name: 'Русский', dir: 'ltr', locale: 'ru-RU' },
  es: { name: 'Español', dir: 'ltr', locale: 'es-ES' },
  fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
};

type Katalog = Partial<Record<UiKey, string>>;

/** Vorhandene Kataloge. Neue Sprache: Datei anlegen und hier eintragen. */
const KATALOGE: Partial<Record<UiSprache, Katalog>> = { de, en };

/** Sprachen, die in der Auswahl angeboten werden (nur mit Katalog). */
export const ANGEBOTENE_SPRACHEN: readonly UiSprache[] = UI_SPRACHEN.filter((s) => KATALOGE[s] !== undefined);

export function istUiSprache(wert: unknown): wert is UiSprache {
  return typeof wert === 'string' && (UI_SPRACHEN as readonly string[]).includes(wert);
}

/** Sprache für Engine-Texte: nur 'de' | 'en', sonst Deutsch. */
export function engineSprache(s: UiSprache): Sprache {
  return (SPRACHEN as readonly string[]).includes(s) ? (s as Sprache) : 'de';
}

/** Übersetzt einen UI-Schlüssel; Rückfall auf Deutsch. Platzhalter: {name}. */
export function uebersetze(s: UiSprache, key: UiKey, params?: Readonly<Record<string, string | number>>): string {
  const roh = KATALOGE[s]?.[key] ?? de[key];
  if (!params) return roh;
  return roh.replace(/\{(\w+)\}/g, (ganz, name: string) => {
    const wert = params[name];
    return wert === undefined ? ganz : String(wert);
  });
}

/** ISO-Datum `YYYY-MM-DD` lesbar formatieren (ohne Zeitzonen-Verschiebung). */
export function datumFormat(s: UiSprache, iso: string): string {
  const [j, m, t] = iso.split('-').map(Number);
  if (!j || !m || !t) return iso;
  return new Intl.DateTimeFormat(SPRACH_INFO[s].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(j, m - 1, t)),
  );
}

/** Bevorzugte Sprache aus dem Browser, falls angeboten. */
export function browserSprache(liste: readonly string[]): UiSprache {
  for (const tag of liste) {
    const kurz = tag.toLowerCase().split('-')[0];
    if (istUiSprache(kurz) && ANGEBOTENE_SPRACHEN.includes(kurz)) return kurz;
  }
  return 'de';
}
