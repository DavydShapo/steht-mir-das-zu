import fc from 'fast-check';
import type { Adult, Answers, Child } from '../types.ts';

export const STICHTAG = '2026-12-11';

/** Kurzschreibweise für Testhaushalte. */
export function haushalt(teil: Partial<Answers> & Pick<Answers, 'erwachsene'>): Answers {
  return { kinder: [], wohnform: 'miete', ...teil };
}

const betrag = (max: number) => fc.integer({ min: 0, max });
const optional = <T>(arb: fc.Arbitrary<T>) => fc.option(arb, { nil: undefined, freq: 3 });

/** Entfernt `undefined`-Felder (wegen exactOptionalPropertyTypes). */
function ohneUndefined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

const erwachsener: fc.Arbitrary<Adult> = fc
  .record({
    alter: optional(fc.integer({ min: 18, max: 95 })),
    erwerbBrutto: optional(betrag(7000)),
    erwerbNetto: optional(betrag(5000)),
    rente: optional(betrag(3000)),
    lohnersatz: optional(betrag(2500)),
    sonstiges: optional(betrag(1000)),
    ausbildung: optional(fc.constantFrom('keine', 'schule', 'ausbildung', 'studium') as fc.Arbitrary<Adult['ausbildung'] & string>),
    schwerbehindert: optional(fc.boolean()),
  })
  .map((e) => {
    // Netto nie über Brutto.
    const netto = e.erwerbNetto !== undefined && e.erwerbBrutto !== undefined ? Math.min(e.erwerbNetto, e.erwerbBrutto) : e.erwerbNetto;
    return ohneUndefined({ ...e, erwerbNetto: netto }) as Adult;
  });

const kind: fc.Arbitrary<Child> = fc
  .record({
    alter: fc.integer({ min: 0, max: 26 }),
    unterhalt: optional(betrag(700)),
    betreuung: optional(fc.constantFrom('kita', 'schule', 'ausbildung', 'keine') as fc.Arbitrary<Child['betreuung'] & string>),
  })
  .map((k) => ohneUndefined(k) as Child);

/** Zufällige, aber plausible Haushalte für Eigenschafts-Tests. */
export const haushalte: fc.Arbitrary<Answers> = fc
  .record({
    plz: optional(fc.constantFrom('10115', '80331', '44137', '04103', '99999', '12345', '50667')),
    mietstufeManuell: fc.option(fc.integer({ min: 1, max: 7 }), { nil: undefined, freq: 5 }),
    erwachsene: fc.array(erwachsener, { minLength: 1, maxLength: 2 }),
    kinder: fc.array(kind, { maxLength: 6 }),
    wohnform: fc.constantFrom('miete', 'miete', 'miete', 'miete', 'eigentum', 'sonstiges') as fc.Arbitrary<Answers['wohnform'] & string>,
    kaltmiete: fc.option(betrag(2500), { nil: undefined, freq: 8 }),
    heizkosten: optional(betrag(400)),
    bezugGrundsicherung: optional(fc.constantFrom('ja', 'nein') as fc.Arbitrary<'ja' | 'nein'>),
    vermoegenHoch: fc.option(fc.constantFrom('ja', 'nein') as fc.Arbitrary<'ja' | 'nein'>, { nil: undefined, freq: 4 }),
  })
  .map((a) => ohneUndefined(a) as Answers);
