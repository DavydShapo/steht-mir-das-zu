import { describe, expect, it } from 'vitest';
import { berechneKiz } from './benefits/kinderzuschlag.ts';
import { berechneWohngeld } from './benefits/wohngeld.ts';
import { regeln2026 } from './rules/2026/index.ts';
import type { RuleSet } from './rules/schema.ts';
import { haushalt } from './test-support/haushalte.ts';

/**
 * Abgleich mit veröffentlichten Rechenbeispielen Dritter.
 *
 * Die Beispiele nutzen teils ältere Werte. Wir setzen genau diese Werte in ein
 * Test-Regelwerk ein und prüfen so, dass unser RECHENWEG (Formel, Reihenfolge,
 * Rundung, Minderung) die veröffentlichten Ergebnisse exakt trifft.
 */
const p = <T>(wert: T) => ({ wert, quelle: 'wogg_19' }) as const;

describe('Wohngeld: Berliner Mieterverein, Infoblatt 6001/25 (Berechnungsbeispiel S. 4)', () => {
  // Alleinstehend, Arbeitslosengeld I 820 € (keine Abzüge), Mietenstufe IV,
  // Bruttokaltmiete 385 €, Heizkostenentlastung 110,40 € → M = 495,40 €. Ergebnis laut Infoblatt: 263 €.
  // Das Infoblatt rechnet noch mit den Formelwerten b, c von 2023; ab 2025 gelten neue (Anlage 2 WoGG
  // i. d. F. BGBl. 2024 I Nr. 314, abgeglichen mit buzer.de und dejure.org).
  it('mit den Formelwerten des Infoblatts (b, c von 2023): exakt 263 €', () => {
    const k = [...regeln2026.wohngeld.koeffizienten.wert];
    k[0] = { a: 0.04, b: 4.991e-4, c: 4.62e-5 };
    const rs: RuleSet = { ...regeln2026, wohngeld: { ...regeln2026.wohngeld, koeffizienten: p(k) } };
    const r = berechneWohngeld(rs, { personen: 1, mietstufe: 4, miete: 385, jahreseinkommen: 820 * 12 });
    expect(r.M).toBeCloseTo(495.4, 6);
    expect(r.Y).toBe(820);
    expect(r.wohngeld).toBe(263);
  });
  it('mit den ab 2025 gültigen Formelwerten: 276 €', () => {
    expect(berechneWohngeld(regeln2026, { personen: 1, mietstufe: 4, miete: 385, jahreseinkommen: 820 * 12 }).wohngeld).toBe(276);
  });
});

describe('Kinderzuschlag: Merkblatt der Familienkasse (FK KiZ 2 – 01.20), Rechenweg', () => {
  // Werte von 2020: Regelbedarf Partner 389 €, KiZ höchstens 185 € je Kind,
  // Erwerbsfreibetrag 100 € + 20 % von 100–1.000 € + 10 % von 1.000–1.500 € (mit Kind).
  const gs = regeln2026.grundsicherung;
  const kiz = regeln2026.kinderzuschlag;
  const rs2020: RuleSet = {
    ...regeln2026,
    grundsicherung: {
      ...gs,
      regelbedarfPartner: { ...gs.regelbedarfPartner, wert: 389 },
      freibetragStufen: { ...gs.freibetragStufen, wert: [{ bis: 1000, prozent: 20 }, { bis: 1500, prozent: 10 }] },
    },
    kinderzuschlag: { ...kiz, hoechstbetragJeKind: { ...kiz.hoechstbetragJeKind, wert: 185 } },
  };

  it('Abschnitt 2.2, Beispiel 1: Paar, 3 Kinder, Miete 900 € → 465 €', () => {
    // Vater 2.000 € brutto → berücksichtigt 1.227 € (Freibetrag 330 € ⇒ Netto 1.557 €)
    // Mutter 750 € brutto → berücksichtigt 309 € (Freibetrag 230 € ⇒ Netto 539 €)
    // Elternbedarf 389 + 389 + 62 % · 900 = 1.336 €; Überschuss 200 € · 45 % = 90 €; 3 · 185 − 90 = 465 €
    const r = berechneKiz(
      rs2020,
      haushalt({
        erwachsene: [{ erwerbBrutto: 2000, erwerbNetto: 1557 }, { erwerbBrutto: 750, erwerbNetto: 539 }],
        kinder: [{ alter: 8 }, { alter: 10 }, { alter: 12 }],
        kaltmiete: 900,
        heizkosten: 0,
      }),
    );
    expect(r.elternbedarf).toBeCloseTo(1336, 6);
    expect(r.elterneinkommen.min).toBeCloseTo(1536, 6);
    expect(r.kiz).toEqual({ min: 465, max: 465 });
  });

  it('Abschnitt 2.2, Beispiel 2: Paar, 1 Kind, Miete 800 € → 68 €', () => {
    // Vater 2.700 € brutto → berücksichtigt 1.702 €; Elternbedarf 389 + 389 + 83 % · 800 = 1.442 €
    // Überschuss 260 € · 45 % = 117 €; 185 − 117 = 68 €
    const r = berechneKiz(
      rs2020,
      haushalt({ erwachsene: [{ erwerbBrutto: 2700, erwerbNetto: 2032 }, {}], kinder: [{ alter: 8 }], kaltmiete: 800, heizkosten: 0 }),
    );
    expect(r.elternbedarf).toBeCloseTo(1442, 6);
    expect(r.kiz).toEqual({ min: 68, max: 68 });
  });

  it('Abschnitt 2.1, Beispiel 1: 300 € Unterhalt mindern um 45 % → höchstens 50 €', () => {
    const r = berechneKiz(
      rs2020,
      haushalt({ erwachsene: [{ erwerbBrutto: 1500, erwerbNetto: 1100 }, {}], kinder: [{ alter: 8, unterhalt: 300 }], kaltmiete: 800, heizkosten: 0 }),
    );
    expect(r.kinderanteil).toBeCloseTo(50, 6);
  });
});
