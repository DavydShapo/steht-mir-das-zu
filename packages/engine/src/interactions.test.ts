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

  it('Fall 3: auch mit Wohngeld + KiZ bleibt deutliche Lücke → Grundsicherung, kein Wohngeld/KiZ', () => {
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
    const a = haushalt({ plz: '80331', erwachsene: [{ alter: 75, rente: 200 }], kaltmiete: 650, heizkosten: 90 });
    expect(status(a)).toMatchObject({ wohngeld: 'eher_nicht', grundsicherung: 'moeglich' });
    const gs = ergebnis(a, 'grundsicherung');
    expect(gs.quellen.map((q) => q.id)).toContain('sgb12_41');
    expect(gs.variante).toBe('alter');
  });

  it('Rentnerin mit kleiner Rente, Wohngeld deckt fast alles: Wahl zwischen Wohngeld und Grundsicherung', () => {
    const a = haushalt({ plz: '80331', erwachsene: [{ alter: 75, rente: 450 }], kaltmiete: 650, heizkosten: 90 });
    expect(status(a)).toMatchObject({ wohngeld: 'moeglich', grundsicherung: 'moeglich' });
    expect(ergebnis(a, 'wohngeld').wechselwirkungen.map((w) => w.key)).toContain('ww.wahlrechtWohngeld');
  });

  it('Geringverdiener: Lücke nur durch Freibeträge → Wohngeld bleibt möglich (Review-Befund 2)', () => {
    const a = haushalt({ plz: '10115', erwachsene: [{ erwerbBrutto: 1400, erwerbNetto: 1120 }], kaltmiete: 450, heizkosten: 80 });
    const wg = ergebnis(a, 'wohngeld');
    expect(wg.status).toBe('moeglich');
    expect(wg.betragMonat!.min).toBeGreaterThan(100);
  });

  it('Vermögen über Grenze: Grundsicherung aus, Wohngeld bleibt (eigene Vermögensgrenze, Review-Befund 1)', () => {
    const a = haushalt({ plz: '44137', erwachsene: [{ alter: 70, rente: 700 }], kaltmiete: 450, heizkosten: 80, vermoegenHoch: 'ja' });
    const s = status(a);
    expect(s.grundsicherung).toBe('eher_nicht');
    expect(s.wohngeld).toBe('moeglich');
    expect(ergebnis(a, 'wohngeld').wechselwirkungen.map((w) => w.key)).toEqual(['ww.plausibilitaet']);
  });

  it('Studentin mit Kind: keine Grundsicherung (§ 7 Abs. 5 SGB II), Wohngeld bleibt (Review-Befund 4)', () => {
    const a = haushalt({ plz: '10115', erwachsene: [{ alter: 24, ausbildung: 'studium', erwerbBrutto: 500 }], kinder: [{ alter: 2 }], kaltmiete: 550, heizkosten: 80 });
    const s = status(a);
    expect(s.grundsicherung).toBe('eher_nicht');
    expect(s.wohngeld).toBe('moeglich');
    expect(s.bildung_teilhabe).toBe('moeglich');
  });

  it('Student ohne Kind: weder Grundsicherung noch Wohngeld', () => {
    const s = status(haushalt({ plz: '10115', erwachsene: [{ alter: 22, ausbildung: 'studium', erwerbBrutto: 500 }], kaltmiete: 450 }));
    expect(s).toMatchObject({ grundsicherung: 'eher_nicht', wohngeld: 'eher_nicht' });
  });

  it('Eigentum: Lastenzuschuss nicht berechnet → KiZ/Grundsicherung nur als Einschätzung (Review-Befund 5)', () => {
    const a = haushalt({ wohnform: 'eigentum', erwachsene: [{ erwerbBrutto: 2500, erwerbNetto: 1850 }, {}], kinder: [{ alter: 5 }, { alter: 9 }], kaltmiete: 900, heizkosten: 150 });
    for (const id of ['kinderzuschlag', 'grundsicherung'] as const) {
      const r = ergebnis(a, id);
      expect(r.status).toBe('moeglich');
      expect(r.einschaetzung).toBe(true);
      expect(r.wechselwirkungen.map((w) => w.key)).toContain('ww.wohngeldUnklar');
    }
  });

  it('Laufender Bezug, aber Einkommen reicht rechnerisch: Hinweis statt stillem „eher nicht“ (Review-Befund 11)', () => {
    const r = ergebnis(haushalt({ erwachsene: [{ erwerbBrutto: 2600, erwerbNetto: 1900 }], kaltmiete: 450, heizkosten: 80, bezugGrundsicherung: 'ja' }), 'grundsicherung');
    expect(r.status).toBe('moeglich');
    expect(r.wechselwirkungen.map((w) => w.key)).toContain('ww.bezugTrotzDeckung');
  });

  it('Wohnform „Anders“ ohne Miete: KiZ wird gerechnet, nicht dauerhaft unklar (Review-Befund 10)', () => {
    const r = ergebnis(haushalt({ wohnform: 'sonstiges', erwachsene: [{ erwerbBrutto: 1500, erwerbNetto: 1150 }], kinder: [{ alter: 4 }] }), 'kinderzuschlag');
    expect(r.status).not.toBe('unklar');
  });

  it('Kind ab 25 zählt nicht zur Bedarfsgemeinschaft (Review-Befund 12)', () => {
    const ohne = ergebnis(haushalt({ plz: '44137', erwachsene: [{ erwerbBrutto: 1700, erwerbNetto: 1250 }], kaltmiete: 500, heizkosten: 80 }), 'wohngeld');
    const mit = ergebnis(haushalt({ plz: '44137', erwachsene: [{ erwerbBrutto: 1700, erwerbNetto: 1250 }], kinder: [{ alter: 26 }], kaltmiete: 500, heizkosten: 80 }), 'wohngeld');
    expect(ohne.status).not.toBe('eher_nicht');
    expect(mit.status).not.toBe('eher_nicht');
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
