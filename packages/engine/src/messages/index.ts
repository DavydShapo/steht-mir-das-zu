import type { Message } from '../types.ts';
import { de, type MessageKey } from './de.ts';
import { en } from './en.ts';

export type { MessageKey };

/** Sprachen mit Engine-Texten. Weitere Sprachen dürfen unvollständig sein (Rückfall: Deutsch). */
export type Sprache = 'de' | 'en';
export const SPRACHEN: readonly Sprache[] = ['de', 'en'];

const KATALOGE: Record<Sprache, Partial<Record<MessageKey, string>>> = { de, en };

const LOCALE: Record<Sprache, string> = { de: 'de-DE', en: 'en-GB' };

export function istMessageKey(key: string): key is MessageKey {
  return key in de;
}

/** Text zu einem Schlüssel; fällt auf Deutsch und dann auf den Schlüssel zurück. */
export function text(sprache: Sprache, key: string): string {
  if (!istMessageKey(key)) return key;
  return KATALOGE[sprache][key] ?? de[key];
}

export function euroFormat(sprache: Sprache, betrag: number): string {
  return new Intl.NumberFormat(LOCALE[sprache], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(betrag) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(betrag);
}

/**
 * Füllt Platzhalter: {name}, {name:euro}, {name:leistung}, {name:datum} (ISO-Datum) und
 * {name:spanne} (liest `nameMin`/`nameMax`; gleich → ein Betrag, sonst „X – Y“).
 */
export function formatiere(sprache: Sprache, msg: Message): string {
  return text(sprache, msg.key).replace(/\{(\w+)(?::(\w+))?\}/g, (ganz, name: string, art?: string) => {
    if (art === 'spanne') {
      const min = msg.params?.[`${name}Min`];
      const max = msg.params?.[`${name}Max`];
      if (typeof min !== 'number' || typeof max !== 'number') return ganz;
      return min === max ? euroFormat(sprache, min) : `${euroFormat(sprache, min)} – ${euroFormat(sprache, max)}`;
    }
    const wert = msg.params?.[name];
    if (wert === undefined) return ganz;
    if (art === 'euro' && typeof wert === 'number') return euroFormat(sprache, wert);
    if (art === 'leistung') return text(sprache, `leistung.${String(wert)}.name`);
    if (art === 'datum' && typeof wert === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(wert)) {
      const [j, m, t] = wert.split('-').map(Number);
      return new Intl.DateTimeFormat(LOCALE[sprache], { dateStyle: 'long', timeZone: 'UTC' }).format(Date.UTC(j!, m! - 1, t!));
    }
    return typeof wert === 'number' ? new Intl.NumberFormat(LOCALE[sprache]).format(wert) : wert;
  });
}

/** Schlüssel für Name und Kurztext einer Leistung (berücksichtigt die Variante „im Alter“). */
export function leistungsTextKey(r: { readonly id: string; readonly variante?: string }, teil: 'name' | 'kurz'): MessageKey {
  const key = r.variante === 'alter' ? `leistung.${r.id}.alter.${teil}` : `leistung.${r.id}.${teil}`;
  return (istMessageKey(key) ? key : `leistung.${r.id}.${teil}`) as MessageKey;
}
