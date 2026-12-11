import type { JaNein } from '@smdz/engine';
import type { Option } from '../components/Auswahl.tsx';
import type { AppZustand } from '../state/app.ts';
import { anzahlErwachsene } from '../logik/entwurf.ts';

/** Ja/Nein-Optionen in der aktuellen Sprache. */
export function jaNein(app: AppZustand): Option<JaNein>[] {
  return [
    { wert: 'ja', label: app.t('antwort.ja') },
    { wert: 'nein', label: app.t('antwort.nein') },
  ];
}

/** Name einer erwachsenen Person: „Du“ oder „Partner/in“. */
export function personName(app: AppZustand, i: number): string {
  return i === 0 ? app.t('person.du') : app.t('person.partner');
}

/** Indizes der Erwachsenen im Haushalt. */
export function personenIndizes(app: AppZustand): number[] {
  return anzahlErwachsene(app.entwurf) === 2 ? [0, 1] : [0];
}

export const istPaar = (app: AppZustand) => app.entwurf.haushalt === 'paar';
