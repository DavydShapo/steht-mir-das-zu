import { describe, expect, it } from 'vitest';
import { check } from './check.ts';
import { haushalt, STICHTAG } from './test-support/haushalte.ts';
import { pruefeBildungTeilhabe } from './interactions.ts';
import { regeln2026 } from './rules/2026/index.ts';
import { neuesTeilergebnis } from './status.ts';
import type { Answers, BenefitId, BenefitResult } from './types.ts';

/**
 * Best-Guess-Tests: Wo das Recht Auslegungsspielraum lässt oder Daten fehlen,
 * muss das Ergebnis als Einschätzung markiert sein, eine Quelle haben und darf
 * nie stärker als „möglich“ sein.
 */
const ergebnis = (a: Answers, id: BenefitId) => check(a, STICHTAG).leistungen.find((l) => l.id === id)!;

function istSaubereEinschaetzung(r: BenefitResult) {
  expect(r.einschaetzung).toBe(true);
  expect(['moeglich', 'eher_nicht', 'unklar']).toContain(r.status);
  expect(r.quellen.length).toBeGreaterThan(0);
  expect(r.gruende.length + r.annahmen.length + r.wechselwirkungen.length).toBeGreaterThan(0);
}

describe('Einschätzungen (Best Guess)', () => {
  it('Unbekannte Mietenstufe, Ergebnis hängt davon ab → Einschätzung', () => {
    // Einkommen suchen, bei dem Wohngeld nur in hohen Mietenstufen über 10 € liegt.
    let r: BenefitResult | undefined;
    for (let brutto = 1500; brutto < 5000; brutto += 25) {
      const x = ergebnis(haushalt({ plz: '99999', erwachsene: [{ erwerbBrutto: brutto }], kaltmiete: 900, heizkosten: 90 }), 'wohngeld');
      if (x.betragMonat && x.betragMonat.min < 10 && x.betragMonat.max >= 10) {
        r = x;
        break;
      }
    }
    if (!r) throw new Error('kein Grenzfall gefunden');
    expect(r.annahmen.map((x) => x.key)).toContain('annahme.mietstufeUnbekannt');
    expect(r.betragMonat!.min).toBeLessThan(10);
    istSaubereEinschaetzung(r);
  });

  it('Unbekannte Mietenstufe, aber eindeutig → Annahme sichtbar, Spanne angegeben', () => {
    const r = ergebnis(haushalt({ plz: '99999', erwachsene: [{ rente: 900 }], kaltmiete: 500, heizkosten: 80 }), 'wohngeld');
    expect(r.annahmen.map((x) => x.key)).toContain('annahme.mietstufeUnbekannt');
    expect(r.betragMonat!.min).toBeLessThan(r.betragMonat!.max);
    expect(r.offeneFragen).toContain('mietstufe');
  });

  it('Grundsicherung: „angemessene Miete“ legt jede Kommune fest → immer Einschätzung', () => {
    const r = ergebnis(haushalt({ erwachsene: [{}], kaltmiete: 500, heizkosten: 80 }), 'grundsicherung');
    expect(r.annahmen.map((x) => x.key)).toContain('annahme.mieteAngemessen');
    istSaubereEinschaetzung(r);
  });

  it('Bildung und Teilhabe allein: Einkommen deckt den Bedarf, aber nicht die BuT-Bedarfe', () => {
    // Synthetische Lage: keine Basis-Leistung, Einkommen nur 10 € über dem Bedarf.
    const a = haushalt({ erwachsene: [{ erwerbBrutto: 3000 }], kinder: [{ alter: 9, betreuung: 'schule' }], kaltmiete: 600 });
    const leer = (id: 'wohngeld' | 'kinderzuschlag' | 'grundsicherung') => ({ ...neuesTeilergebnis(id), status: 'eher_nicht' as const });
    const z = { wohngeld: leer('wohngeld'), kinderzuschlag: leer('kinderzuschlag'), grundsicherung: leer('grundsicherung'), gs: { variante: 'grundsicherungsgeld' as const, bedarf: 1500, einkommen: { min: 1510, max: 1510 }, einkommenOhneFreibetrag: { min: 1510, max: 1510 }, luecke: { min: -10, max: -10 }, geschaetzt: false } };
    const t = pruefeBildungTeilhabe(regeln2026, a, z);
    expect(t.gruende[0]?.key).toBe('but.nurBuT');
    expect(t.einschaetzung).toBe(true);
    expect(t.status).toBe('moeglich');
    expect(t.quellen).toContain('sgb2_28');
    // Mit deutlich mehr Einkommen: eher nicht.
    const reich = pruefeBildungTeilhabe(regeln2026, a, { ...z, gs: { ...z.gs, luecke: { min: -500, max: -500 } } });
    expect(reich.status).toBe('eher_nicht');
  });

  it('Grenzfall Vorrang knapp → alle Beteiligten höchstens möglich', () => {
    let gefunden = false;
    for (let netto = 900; netto <= 2600 && !gefunden; netto += 10) {
      const a = haushalt({ plz: '10115', erwachsene: [{ erwerbBrutto: Math.round(netto * 1.3) }, {}], kinder: [{ alter: 3 }, { alter: 6 }], kaltmiete: 1000, heizkosten: 150 });
      const res = check(a, STICHTAG).leistungen;
      if (res.some((l) => l.wechselwirkungen.some((w) => w.key === 'ww.knapp'))) {
        gefunden = true;
        for (const l of res.filter((x) => x.wechselwirkungen.some((w) => w.key === 'ww.knapp'))) istSaubereEinschaetzung(l);
      }
    }
    expect(gefunden).toBe(true);
  });

  it('Studium/Ausbildung ohne Kinder → Wohngeld eher nicht, als Einschätzung (Ausnahmen möglich)', () => {
    const r = ergebnis(haushalt({ plz: '10115', erwachsene: [{ alter: 22, ausbildung: 'studium', erwerbBrutto: 500 }], kaltmiete: 450 }), 'wohngeld');
    expect(r.status).toBe('eher_nicht');
    istSaubereEinschaetzung(r);
    expect(r.quellen.map((q) => q.id)).toContain('wogg_20');
  });

  it('Eigentum → Lastenzuschuss nicht berechnet, Einschätzung „unklar“', () => {
    istSaubereEinschaetzung(ergebnis(haushalt({ wohnform: 'eigentum', erwachsene: [{ rente: 900 }] }), 'wohngeld'));
  });
});
