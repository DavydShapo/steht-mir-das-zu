import { BASISFRAGEN, vertiefungsfragen, type CheckResult, type QuestionId } from '@smdz/engine';

/** Zustandsautomat: Start → Basisfragen → Überblick → Vertiefung → Ergebnis. */
export type Phase =
  | { readonly art: 'start' }
  | { readonly art: 'basis'; readonly index: number }
  | { readonly art: 'ueberblick' }
  | { readonly art: 'vertiefung'; readonly index: number }
  | { readonly art: 'ergebnis' };

export const START: Phase = { art: 'start' };

export function weiter(p: Phase, vertiefung: readonly QuestionId[]): Phase {
  switch (p.art) {
    case 'start':
      return { art: 'basis', index: 0 };
    case 'basis':
      return p.index + 1 < BASISFRAGEN.length ? { art: 'basis', index: p.index + 1 } : { art: 'ueberblick' };
    case 'ueberblick':
      return vertiefung.length > 0 ? { art: 'vertiefung', index: 0 } : { art: 'ergebnis' };
    case 'vertiefung':
      return p.index + 1 < vertiefung.length ? { art: 'vertiefung', index: p.index + 1 } : { art: 'ergebnis' };
    case 'ergebnis':
      return p;
  }
}

export function zurueck(p: Phase, vertiefung: readonly QuestionId[]): Phase {
  switch (p.art) {
    case 'start':
      return p;
    case 'basis':
      return p.index > 0 ? { art: 'basis', index: p.index - 1 } : START;
    case 'ueberblick':
      return { art: 'basis', index: BASISFRAGEN.length - 1 };
    case 'vertiefung':
      return p.index > 0 ? { art: 'vertiefung', index: p.index - 1 } : { art: 'ueberblick' };
    case 'ergebnis':
      return vertiefung.length > 0 ? { art: 'vertiefung', index: vertiefung.length - 1 } : { art: 'ueberblick' };
  }
}

/** Aktuelle Frage-id, falls die Phase eine Frage ist. */
export function aktuelleFrage(p: Phase, vertiefung: readonly QuestionId[]): QuestionId | undefined {
  if (p.art === 'basis') return BASISFRAGEN[p.index];
  if (p.art === 'vertiefung') return vertiefung[p.index];
  return undefined;
}

/** Vertiefungsfragen kommen direkt aus der Engine. */
export function zusatzfragen(ergebnis: CheckResult): QuestionId[] {
  return vertiefungsfragen(ergebnis);
}

/** Ist die Phase serialisiert gültig? (Für gespeicherte Daten.) */
export function istPhase(x: unknown): x is Phase {
  if (typeof x !== 'object' || x === null) return false;
  const p = x as { art?: unknown; index?: unknown };
  if (p.art === 'start' || p.art === 'ueberblick' || p.art === 'ergebnis') return true;
  return (p.art === 'basis' || p.art === 'vertiefung') && typeof p.index === 'number' && Number.isInteger(p.index) && p.index >= 0;
}
