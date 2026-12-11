import { describe, expect, it } from 'vitest';
import { check } from './check.ts';
import { GEGENSTUECK, MATRIX, beziehung } from './interactions.ts';
import { regeln2026 } from './rules/2026/index.ts';
import { haushalt, STICHTAG } from './test-support/haushalte.ts';
import { BENEFIT_IDS, type Answers, type BenefitId } from './types.ts';
import { istMessageKey } from './messages/index.ts';

const status = (a: Answers) => Object.fromEntries(check(a, STICHTAG).leistungen.map((l) => [l.id, l.status])) as Record<BenefitId, string>;
const ergebnis = (a: Answers, id: BenefitId) => check(a, STICHTAG).leistungen.find((l) => l.id === id)!;

describe('Wechselwirkungs-Matrix', () => {
  it('jede Leistung ist gegen JEDE andere eingetragen', () => {
    for (const a of BENEFIT_IDS)
      for (const b of BENEFIT_IDS) {
        if (a === b) expect(beziehung(a, b)).toBeUndefined();
        else expect(beziehung(a, b), `${a} → ${b}`).toBeDefined();
      }
    expect(Object.keys(MATRIX).sort()).toEqual([...BENEFIT_IDS].sort());
  });

  it('die Matrix ist widerspruchsfrei (A→B passt zu B→A)', () => {
    for (const a of BENEFIT_IDS)
      for (const b of BENEFIT_IDS) {
        if (a === b) continue;
        expect(beziehung(b, a)!.beziehung, `${a} ↔ ${b}`).toBe(GEGENSTUECK[beziehung(a, b)!.beziehung]);
      }
  });

  it('jeder Eintrag hat Begründung und gültige Quellen', () => {
    for (const a of BENEFIT_IDS)
      for (const b of BENEFIT_IDS) {
        const w = beziehung(a, b);
        if (!w) continue;
        expect(istMessageKey(w.grund.key)).toBe(true);
        expect(w.quellen.length).toBeGreaterThan(0);
        for (const q of w.quellen) expect(regeln2026.quellen, `${a}→${b}: ${q}`).toHaveProperty(q);
      }
  });
});

describe('Vorrangprüfung Wohngeld / Kinderzuschlag / Grundsicherung', () => {
  it('Fall 1: Einkommen reicht allein → keine Grundsicherung, Wohngeld möglich', () => {
    const s = status(haushalt({ plz: '44137', erwachsene: [{ rente: 1000 }], kaltmiete: 450, heizkosten: 80 }));
    expect(s.grundsicherung).toBe('eher_nicht');
    expect(s.wohngeld).toBe('wahrscheinlich');
  });

  it('Fall 2: Wohngeld + KiZ schließen die Lücke → beide wahrscheinlich, Grundsicherung eher nicht', () => {
    const a = haushalt({ plz: '10115', erwachsene: [{ erwerbBrutto: 2500, erwerbNetto: 1850 }, {}], kinder: [{ alter: 5 }, { alter: 9 }], kaltmiete: 900, heizkosten: 150 });
    const s = status(a);
    expect(s).toMatchObject({ wohngeld: 'wahrscheinlich', kinderzuschlag: 'wahrscheinlich', grundsicherung: 'eher_nicht', bildung_teilhabe: 'wahrscheinlich' });
    expect(ergebnis(a, 'grundsicherung').wechselwirkungen.map((w) => w.key)).toContain('ww.vorrangReicht');
    expect(ergebnis(a, 'grundsicherung').gruende.map((w) => w.key)).toContain('gs.lueckeOhneVorrang');
  });

  it('Fall 3: auch mit Wohngeld + KiZ bleibt Lücke → Grundsicherung, kein Wohngeld/KiZ (§ 7 WoGG)', () => {
    const a = haushalt({ plz: '50667', erwachsene: [{ erwerbBrutto: 700, erwerbNetto: 700 }, {}], kinder: [{ alter: 2 }, { alter: 4 }, { alter: 7 }], kaltmiete: 1100, heizkosten: 150 });
    const s = status(a);
    expect(s.grundsicherung).toBe('moeglich');
    expect(s.wohngeld).toBe('eher_nicht');
    expect(s.kinderzuschlag).toBe('eher_nicht');
    expect(s.bildung_teilhabe).toBe('moeglich');
    expect(ergebnis(a, 'wohngeld').wechselwirkungen.map((w) => w.key)).toContain('ww.grundsicherungStattWohngeld');
  });

  it('Fall 3 mit laufendem Bezug: Grundsicherung wahrscheinlich, keine Einschätzung', () => {
    const a = haushalt({ erwachsene: [{}], kinder: [{ alter: 4 }], kaltmiete: 500, heizkosten: 80, bezugGrundsicherung: 'ja' });
    const r = ergebnis(a, 'grundsicherung');
    expect(r.status).toBe('wahrscheinlich');
    expect(r.einschaetzung).toBe(false);
  });

  it('Ohne Einkommen und ohne Kinder: Grundsicherung statt Wohngeld', () => {
    const s = status(haushalt({ plz: '04103', erwachsene: [{ alter: 40 }], kaltmiete: 400, heizkosten: 70 }));
    expect(s.wohngeld).toBe('eher_nicht');
    expect(s.grundsicherung).toBe('moeglich');
  });

  it('Rentnerin mit sehr kleiner Rente: Grundsicherung im Alter statt Wohngeld', () => {
    const a = haushalt({ plz: '80331', erwachsene: [{ alter: 75, rente: 450 }], kaltmiete: 650, heizkosten: 90 });
    expect(status(a)).toMatchObject({ wohngeld: 'eher_nicht', grundsicherung: 'moeglich' });
    expect(ergebnis(a, 'grundsicherung').quellen.map((q) => q.id)).toContain('sgb12_41');
  });

  it('Gutverdiener: alles eher nicht', () => {
    expect(status(haushalt({ plz: '80331', erwachsene: [{ erwerbBrutto: 6000 }], kaltmiete: 1200 }))).toEqual({
      wohngeld: 'eher_nicht',
      kinderzuschlag: 'eher_nicht',
      bildung_teilhabe: 'eher_nicht',
      grundsicherung: 'eher_nicht',
    });
  });
});

describe('Bildung und Teilhabe hängt an der Basis-Leistung', () => {
  it('über Wohngeld (ohne KiZ)', () => {
    // Rentnerin mit Enkelkind: KiZ-Mindesteinkommen ok, aber Wohngeld trägt.
    const a = haushalt({ plz: '44137', erwachsene: [{ rente: 1500 }], kinder: [{ alter: 10, betreuung: 'schule', unterhalt: 400 }], kaltmiete: 550, heizkosten: 90 });
    const but = ergebnis(a, 'bildung_teilhabe');
    expect(['wahrscheinlich', 'moeglich']).toContain(but.status);
    expect(but.gruende[0]?.key).toBe('but.ueber');
  });
  it('Kinder über 25 zählen nicht', () => {
    expect(ergebnis(haushalt({ erwachsene: [{}], kinder: [{ alter: 26 }], kaltmiete: 400 }), 'bildung_teilhabe').status).toBe('eher_nicht');
  });
  it('Schulbedarf + Teilhabe als Betrag: 15 € + 195 €/12 je Schulkind', () => {
    const a = haushalt({ plz: '10115', erwachsene: [{ erwerbBrutto: 2500, erwerbNetto: 1850 }, {}], kinder: [{ alter: 5, betreuung: 'kita' }, { alter: 9, betreuung: 'schule' }], kaltmiete: 900, heizkosten: 150 });
    expect(ergebnis(a, 'bildung_teilhabe').betragMonat).toEqual({ min: 0, max: Math.round(2 * 15 + 195 / 12) });
  });
});
