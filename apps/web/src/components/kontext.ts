import { useContext } from 'solid-js';
import { AppKontext, type AppZustand } from '../state/app.ts';

/** Kurzform für den App-Kontext in Bauteilen. */
export function useApp(): AppZustand {
  return useContext(AppKontext);
}

/** Verbindet ids für `aria-describedby` (leere werden ausgelassen). */
export function ids(...liste: (string | false | undefined)[]): string | undefined {
  const s = liste.filter((x): x is string => typeof x === 'string' && x !== '').join(' ');
  return s === '' ? undefined : s;
}
