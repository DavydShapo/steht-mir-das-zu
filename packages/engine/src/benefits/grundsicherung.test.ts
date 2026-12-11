import { describe, expect, it } from 'vitest';
import { erwerbsfreibetrag, mehrbedarfAlleinerziehend } from '../household.ts';
import { regeln2026 } from '../rules/2026/index.ts';
import { haushalt } from '../test-support/haushalte.ts';
import { berechneGrundsicherung, variante } from './grundsicherung.ts';

const gs = regeln2026.grundsicherung;

describe('Erwerbsfreibetrag § 11b SGB II', () => {
  it.each([
    [0, false, 0],
    [80, false, 80],
    [100, false, 100],
    [520, false, 184],
    [1000, false, 328],
    [1200, false, 348],
    [2000, false, 348],
    [1500, true, 378],
    [3000, true, 378],
  ] as const)('%d € brutto (Kind: %s) → %d € frei', (brutto, kind, frei) => {
    expect(erwerbsfreibetrag(gs, brutto, kind)).toBeCloseTo(frei, 6);
  });
});

describe('Mehrbedarf Alleinerziehende § 21 Abs. 3 SGB II', () => {
  const ae = (alter: number[]) => mehrbedarfAlleinerziehend(gs, haushalt({ erwachsene: [{}], kinder: alter.map((a) => ({ alter: a })) }));
  it('1 Kind unter 7: 36 %', () => expect(ae([3])).toBeCloseTo(0.36 * 563, 6));
  it('1 Kind 10 Jahre: 12 %', () => expect(ae([10])).toBeCloseTo(0.12 * 563, 6));
  it('2 Kinder unter 16: 36 %', () => expect(ae([10, 12])).toBeCloseTo(0.36 * 563, 6));
  it('4 Kinder ab 7: 48 %', () => expect(ae([8, 10, 12, 16])).toBeCloseTo(0.48 * 563, 6));
  it('6 Kinder: höchstens 60 %', () => expect(ae([8, 9, 10, 11, 12, 13])).toBeCloseTo(0.6 * 563, 6));
  it('Paar: kein Mehrbedarf', () => expect(mehrbedarfAlleinerziehend(gs, haushalt({ erwachsene: [{}, {}], kinder: [{ alter: 3 }] }))).toBe(0));
});

describe('Bedarf und Einkommen', () => {
  it('Paar mit 2 Kindern (3, 15): Regelbedarfe + Warmmiete', () => {
    const r = berechneGrundsicherung(regeln2026, haushalt({ erwachsene: [{}, {}], kinder: [{ alter: 3 }, { alter: 15 }], kaltmiete: 700, heizkosten: 100 }));
    expect(r.bedarf).toBe(2 * 506 + 357 + 471 + 800);
    expect(r.einkommen).toEqual({ min: 2 * 259, max: 2 * 259 });
  });
  it('Rente: 12 % Kranken-/Pflegeversicherung und 30 € Versicherungspauschale', () => {
    const r = berechneGrundsicherung(regeln2026, haushalt({ erwachsene: [{ alter: 70, rente: 800 }], kaltmiete: 400, heizkosten: 80 }));
    expect(r.einkommen.min).toBeCloseTo(800 * 0.88 - 30, 6);
    expect(r.variante).toBe('alter');
  });
  it('Variante nach Alter', () => {
    expect(variante(regeln2026, haushalt({ erwachsene: [{ alter: 66 }] }))).toBe('grundsicherungsgeld');
    expect(variante(regeln2026, haushalt({ erwachsene: [{ alter: 67 }] }))).toBe('alter');
  });
});

describe('Kindeseinkommen', () => {
  it('Unterhalt über dem Kindesbedarf zählt nicht bei den Eltern (nur Kindergeld)', () => {
    const r = berechneGrundsicherung(regeln2026, haushalt({ erwachsene: [{}], kinder: [{ alter: 3, unterhalt: 2000 }], kaltmiete: 600, heizkosten: 0 }));
    // Kindesbedarf: 357 + 300 (halbe Miete) = 657 → zählt 657 + Kindergeld 259
    expect(r.einkommen.min).toBeCloseTo(657 + 259, 6);
  });
  it('Kinder ab 25 sind nicht in der Bedarfsgemeinschaft, tragen aber ihren Mietanteil', () => {
    const r = berechneGrundsicherung(regeln2026, haushalt({ erwachsene: [{}], kinder: [{ alter: 26 }], kaltmiete: 600, heizkosten: 0 }));
    expect(r.bedarf).toBe(563 + 300);
  });
});
