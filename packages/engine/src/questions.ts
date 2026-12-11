import type { BenefitId, CheckResult, QuestionId } from './types.ts';

/** Stufe 1 = Basisfragen für alle, Stufe 2 = Vertiefung je Bereich. */
export type Stufe = 1 | 2;

export interface Frage {
  readonly id: QuestionId;
  readonly stufe: Stufe;
  /** Für welche Leistungen die Frage wichtig ist. */
  readonly bereiche: readonly BenefitId[];
}

const ALLE: readonly BenefitId[] = ['wohngeld', 'kinderzuschlag', 'bildung_teilhabe', 'grundsicherung'];

/** Fragenkatalog in Anzeigereihenfolge. Texte liegen in der App (UI-Übersetzungen). */
export const FRAGEN: readonly Frage[] = [
  { id: 'plz', stufe: 1, bereiche: ['wohngeld', 'bildung_teilhabe'] },
  { id: 'haushalt', stufe: 1, bereiche: ALLE },
  { id: 'alter', stufe: 1, bereiche: ['grundsicherung'] },
  { id: 'kinder', stufe: 1, bereiche: ALLE },
  { id: 'wohnform', stufe: 1, bereiche: ['wohngeld', 'grundsicherung'] },
  { id: 'kaltmiete', stufe: 1, bereiche: ALLE },
  { id: 'einkommen', stufe: 1, bereiche: ALLE },
  { id: 'ausbildung', stufe: 1, bereiche: ['wohngeld'] },
  { id: 'bezug', stufe: 1, bereiche: ['grundsicherung', 'wohngeld'] },

  { id: 'mietstufe', stufe: 2, bereiche: ['wohngeld'] },
  { id: 'heizkosten', stufe: 2, bereiche: ['kinderzuschlag', 'grundsicherung'] },
  { id: 'netto', stufe: 2, bereiche: ['kinderzuschlag', 'grundsicherung'] },
  { id: 'unterhalt', stufe: 2, bereiche: ['wohngeld', 'kinderzuschlag', 'grundsicherung'] },
  { id: 'betreuung', stufe: 2, bereiche: ['bildung_teilhabe', 'kinderzuschlag'] },
  { id: 'schwerbehinderung', stufe: 2, bereiche: ['wohngeld'] },
  { id: 'vermoegen', stufe: 2, bereiche: ['kinderzuschlag', 'grundsicherung'] },
];

export const BASISFRAGEN: readonly QuestionId[] = FRAGEN.filter((f) => f.stufe === 1).map((f) => f.id);

/**
 * Vertiefungsfragen nach der ersten Auswertung: nur für Leistungen, die nicht
 * schon „eher nicht“ sind, und nur Fragen, die das Ergebnis genauer machen.
 */
export function vertiefungsfragen(ergebnis: CheckResult): QuestionId[] {
  const offen = new Set<QuestionId>();
  for (const l of ergebnis.leistungen) {
    if (l.status === 'eher_nicht') continue;
    for (const q of l.offeneFragen) offen.add(q);
  }
  return FRAGEN.filter((f) => f.stufe === 2 && offen.has(f.id)).map((f) => f.id);
}
