import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { regeln2026 } from '../rules/2026/index.ts';
import { haushalt, STICHTAG } from '../test-support/haushalte.ts';
import { berechneKiz, pruefeKinderzuschlag } from './kinderzuschlag.ts';

const rs = regeln2026;

describe('Kinderzuschlag', () => {
  it('ohne Kinder: eher nicht', () => {
    const { teil } = pruefeKinderzuschlag(rs, haushalt({ erwachsene: [{ erwerbBrutto: 1500 }], kaltmiete: 500 }));
    expect(teil.status).toBe('eher_nicht');
    expect(teil.gruende[0]?.key).toBe('kiz.keineKinder');
  });

  it('nur volljähriges Kind ohne Ausbildung: eher nicht', () => {
    const { teil } = pruefeKinderzuschlag(rs, haushalt({ erwachsene: [{ erwerbBrutto: 1500 }], kinder: [{ alter: 20, betreuung: 'keine' }], kaltmiete: 500 }));
    expect(teil.gruende[0]?.key).toBe('kiz.keineKindergeldKinder');
  });

  it.each([
    ['Alleinerziehend 599 €', 1, 599, 'eher_nicht'],
    ['Alleinerziehend 600 €', 1, 600, 'ok'],
    ['Paar 899 €', 2, 899, 'eher_nicht'],
    ['Paar 900 €', 2, 900, 'ok'],
  ] as const)('Mindesteinkommen: %s', (_n, erwachsene, brutto, erwartet) => {
    const a = haushalt({
      erwachsene: erwachsene === 1 ? [{ erwerbBrutto: brutto, erwerbNetto: brutto }] : [{ erwerbBrutto: brutto, erwerbNetto: brutto }, {}],
      kinder: [{ alter: 4 }],
      kaltmiete: 600,
      heizkosten: 100,
    });
    const { teil } = pruefeKinderzuschlag(rs, a);
    if (erwartet === 'eher_nicht') expect(teil.gruende.map((g) => g.key)).toContain('kiz.mindesteinkommen');
    else expect(teil.gruende.map((g) => g.key)).not.toContain('kiz.mindesteinkommen');
  });

  it('Einkommen unter Elternbedarf: voller Höchstbetrag 297 € je Kind', () => {
    const a = haushalt({ erwachsene: [{ erwerbBrutto: 1200, erwerbNetto: 950 }, {}], kinder: [{ alter: 3 }, { alter: 8 }], kaltmiete: 800, heizkosten: 120 });
    expect(berechneKiz(rs, a).kiz).toEqual({ min: 594, max: 594 });
  });

  it('45 % des übersteigenden Elterneinkommens mindern den KiZ (Rechnung von Hand)', () => {
    // Alleinerziehend, 1 Kind (5): Elternbedarf = 563 + 36 % · 563 + 77 % · (500 + 100)
    const bedarf = 563 + 0.36 * 563 + 0.77 * 600; // 1227,68
    // Netto 1.600, Brutto 2.000 → Freibetrag mit Kind: 100 + 84 + 144 + 50 = 378
    const einkommen = 1600 - 378; // 1.222 < Bedarf → kein Abzug
    expect(einkommen).toBeLessThan(bedarf);
    const a = haushalt({ erwachsene: [{ erwerbBrutto: 2000, erwerbNetto: 1600 }], kinder: [{ alter: 5 }], kaltmiete: 500, heizkosten: 100 });
    const r = berechneKiz(rs, a);
    expect(r.elternbedarf).toBeCloseTo(bedarf, 6);
    expect(r.kiz).toEqual({ min: 297, max: 297 });

    // Netto 1.900 → Einkommen 1.522, Überschuss 294,32 → Minderung 132,44 → KiZ 164,56 ≈ 165
    const b = haushalt({ ...a, erwachsene: [{ erwerbBrutto: 2400, erwerbNetto: 1900 }] });
    const rb = berechneKiz(rs, b);
    expect(rb.kiz.min).toBe(Math.round(297 - 0.45 * (1900 - 378 - bedarf)));
  });

  it('Unterhalt des Kindes mindert dessen KiZ um 45 %', () => {
    const a = haushalt({ erwachsene: [{ erwerbBrutto: 1200, erwerbNetto: 950 }], kinder: [{ alter: 8, unterhalt: 200 }], kaltmiete: 600, heizkosten: 100 });
    expect(berechneKiz(rs, a).kinderanteil).toBeCloseTo(297 - 90, 6);
  });

  it('Netto fehlt: Spanne und Annahme', () => {
    const a = haushalt({ erwachsene: [{ erwerbBrutto: 3000 }, {}], kinder: [{ alter: 3 }, { alter: 8 }], kaltmiete: 900, heizkosten: 150 });
    const { teil, rechnung } = pruefeKinderzuschlag(rs, a);
    expect(rechnung?.nettoGeschaetzt).toBe(true);
    expect(teil.annahmen.map((x) => x.key)).toContain('annahme.nettoGeschaetzt');
    expect(rechnung!.kiz.min).toBeLessThanOrEqual(rechnung!.kiz.max);
  });

  it('Vermögen über Freigrenze: eher nicht', () => {
    const a = haushalt({ erwachsene: [{ erwerbBrutto: 1500 }], kinder: [{ alter: 3 }], kaltmiete: 600, vermoegenHoch: 'ja' });
    expect(check(a, STICHTAG).leistungen.find((l) => l.id === 'kinderzuschlag')?.status).toBe('eher_nicht');
  });
});

describe('Minderung nach Einkommensart (§ 6a Abs. 6 BKGG, Review-Befund 3)', () => {
  const basis = { kinder: [{ alter: 4 }, { alter: 8 }], kaltmiete: 900, heizkosten: 150 } as const;
  it('nur ALG I über dem Bedarf: mindert voll → kein KiZ', () => {
    const r = berechneKiz(rs, haushalt({ ...basis, erwachsene: [{ lohnersatz: 2400 }, {}] }));
    // Elternbedarf 2·506 + 71 % · 1.050 = 1.757,50; Einkommen 2.370 → Überschuss 612,50 > 594
    expect(r.kiz.max).toBe(0);
  });
  it('ALG I knapp über dem Bedarf: volle Minderung statt 45 %', () => {
    const r = berechneKiz(rs, haushalt({ ...basis, erwachsene: [{ lohnersatz: 2000 }, {}] }));
    const ueber = 2000 - 30 - (2 * 506 + 0.71 * 1050);
    expect(r.kiz.min).toBe(Math.round(594 - ueber));
  });
  it('gemischt: Lohn mindert zu 45 %, ALG I unterhalb des Bedarfs nicht voll', () => {
    const r = berechneKiz(rs, haushalt({ ...basis, erwachsene: [{ erwerbBrutto: 2500, erwerbNetto: 1900 }, { lohnersatz: 300 }] }));
    const bedarf = 2 * 506 + 0.71 * 1050;
    const einkommen = 1900 - 378 + (300 - 30); // 30 € Versicherungspauschale beim ALG I
    expect(r.kiz.min).toBe(Math.round(594 - 0.45 * (einkommen - bedarf)));
  });
});
