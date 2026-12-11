import type { Component } from 'solid-js';
import type { QuestionId } from '@smdz/engine';
import type { AppZustand } from '../state/app.ts';
import {
  FrageAlter,
  FrageAusbildung,
  FrageBezug,
  FrageEinkommen,
  FrageHaushalt,
  FrageKaltmiete,
  FrageKinder,
  FragePlz,
  FrageWohnform,
} from './Basis.tsx';
import {
  FrageBetreuung,
  FrageHeizkosten,
  FrageMietstufe,
  FrageNetto,
  FrageSchwerbehinderung,
  FrageUnterhalt,
  FrageVermoegen,
} from './Vertiefung.tsx';
import { istPaar } from './hilfen.ts';

/** Bauteil je Frage der Engine. Der Typ erzwingt, dass jede Frage eins hat. */
export const FRAGE_BAUTEILE: Record<QuestionId, Component> = {
  plz: FragePlz,
  haushalt: FrageHaushalt,
  alter: FrageAlter,
  kinder: FrageKinder,
  wohnform: FrageWohnform,
  kaltmiete: FrageKaltmiete,
  einkommen: FrageEinkommen,
  ausbildung: FrageAusbildung,
  bezug: FrageBezug,
  mietstufe: FrageMietstufe,
  heizkosten: FrageHeizkosten,
  netto: FrageNetto,
  unterhalt: FrageUnterhalt,
  betreuung: FrageBetreuung,
  schwerbehinderung: FrageSchwerbehinderung,
  vermoegen: FrageVermoegen,
};

/** Überschrift einer Frage (abhängig von Haushalt und Wohnform). */
export function frageTitel(app: AppZustand, id: QuestionId): string {
  const paar = istPaar(app);
  switch (id) {
    case 'alter':
      return app.t(paar ? 'frage.alter.titelPaar' : 'frage.alter.titel');
    case 'ausbildung':
      return app.t(paar ? 'frage.ausbildung.titelPaar' : 'frage.ausbildung.titel');
    case 'kaltmiete':
      return app.t(
        app.entwurf.wohnform === 'eigentum'
          ? 'frage.kaltmiete.titelEigentum'
          : app.entwurf.wohnform === 'sonstiges'
            ? 'frage.kaltmiete.titelSonstiges'
            : 'frage.kaltmiete.titel',
      );
    default:
      return app.t(`frage.${id}.titel`);
  }
}
