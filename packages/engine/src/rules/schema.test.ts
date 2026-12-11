import { describe, expect, it } from 'vitest';
import { ALLE_REGELWERKE, gemeindenFuerPlz, ortsPfad, ortsWerte, regelwerkFuer } from './registry.ts';
import { regelstand, validateRuleSet, type RuleSet } from './schema.ts';

describe('Regelwerke', () => {
  it.each(ALLE_REGELWERKE.map((r) => [r.id, r] as const))('Regelwerk %s ist gültig (Schema, Quellen, Plausibilität)', (_id, rs) => {
    expect(validateRuleSet(rs)).toEqual([]);
  });

  it('Regelwerke überschneiden sich nicht und haben keine Lücken', () => {
    for (let i = 1; i < ALLE_REGELWERKE.length; i++) {
      const vorher = ALLE_REGELWERKE[i - 1]!;
      const jetzt = ALLE_REGELWERKE[i]!;
      expect(jetzt.gueltigAb > vorher.gueltigBis).toBe(true);
    }
  });

  it('Validierung erkennt Fehler (unbekannte Quelle, fehlende Mietenstufe, unsinnige Werte)', () => {
    const rs = ALLE_REGELWERKE[0]!;
    const kaputt: RuleSet = {
      ...rs,
      wohngeld: {
        ...rs.wohngeld,
        faktor: { wert: -1, quelle: 'gibtsnicht' },
        hoechstbetraege: { ...rs.wohngeld.hoechstbetraege, wert: rs.wohngeld.hoechstbetraege.wert.slice(0, 6) },
      },
      orte: [...rs.orte, { id: 'x', level: 'kommune', name: 'X', parent: 'nirgends', plz: [['99', '1']], werte: { mietstufe: { wert: 9, quelle: 'wogv_anlage' } } }],
    };
    const fehler = validateRuleSet(kaputt).join('\n');
    expect(fehler).toMatch(/unbekannte Quelle "gibtsnicht"/);
    expect(fehler).toMatch(/≥ 0/);
    expect(fehler).toMatch(/7 Mietenstufen/);
    expect(fehler).toMatch(/unbekannte übergeordnete Ebene/);
    expect(fehler).toMatch(/Mietenstufe 1–7/);
    expect(fehler).toMatch(/PLZ-Bereich/);
  });

  it('Regelstand ist das jüngste Prüfdatum', () => {
    expect(regelstand(ALLE_REGELWERKE[0]!)).toBe('2026-12-11');
  });
});

describe('Auswahl nach Stichtag', () => {
  it('2026 → Regelwerk 2026 ohne Hinweis', () => {
    const a = regelwerkFuer('2026-06-01');
    expect(a.regeln.id).toBe('2026');
    expect(a.hinweise).toEqual([]);
  });
  it('2027 → letztes Regelwerk mit Hinweis „veraltet“', () => {
    const a = regelwerkFuer('2027-02-01');
    expect(a.regeln.id).toBe('2026');
    expect(a.hinweise.map((h) => h.key)).toEqual(['regeln.hinweis.veraltet']);
  });
  it('vor 2026 → Hinweis „zu früh“', () => {
    expect(regelwerkFuer('2020-01-01').hinweise.map((h) => h.key)).toEqual(['regeln.hinweis.zuFrueh']);
  });
});

describe('Orts-Baum Bund → Land → Kommune', () => {
  const rs = ALLE_REGELWERKE[0]!;
  it('PLZ findet Gemeinde', () => {
    expect(gemeindenFuerPlz(rs, '10115').map((o) => o.id)).toEqual(['berlin']);
    expect(gemeindenFuerPlz(rs, '04103').map((o) => o.id)).toEqual(['leipzig']);
    expect(gemeindenFuerPlz(rs, '99999')).toEqual([]);
    expect(gemeindenFuerPlz(rs, '1011')).toEqual([]);
  });
  it('PLZ-Bereiche überschneiden sich nicht', () => {
    const kommunen = rs.orte.filter((o) => o.level === 'kommune');
    for (const a of kommunen)
      for (const b of kommunen) {
        if (a.id >= b.id) continue;
        for (const [av, ab] of a.plz ?? [])
          for (const [bv, bb] of b.plz ?? []) expect(av > bb || bv > ab, `${a.id} ↔ ${b.id}`).toBe(true);
      }
  });
  it('Pfad geht von Kommune zu Land; Werte der Kommune überschreiben', () => {
    expect(ortsPfad(rs, 'muenchen').map((o) => o.id)).toEqual(['muenchen', 'BY']);
    expect(ortsWerte(rs, 'muenchen').mietstufe?.wert).toBe(7);
    expect(ortsWerte(rs, 'BY').mietstufe).toBeUndefined();
    expect(ortsWerte(rs, undefined)).toEqual({});
  });
  it('Kommune überschreibt Land (künstliches Beispiel)', () => {
    const test: RuleSet = {
      ...rs,
      orte: [
        { id: 'L', level: 'land', name: 'Land', parent: 'bund', werte: { mietstufe: { wert: 2, quelle: 'wogv_anlage' }, butAntrag: { wert: 'https://land.example', quelle: 'wogv_anlage' } } },
        { id: 'K', level: 'kommune', name: 'Kommune', parent: 'L', werte: { mietstufe: { wert: 5, quelle: 'wogv_anlage' } } },
      ],
    };
    const w = ortsWerte(test, 'K');
    expect(w.mietstufe?.wert).toBe(5);
    expect(w.butAntrag?.wert).toBe('https://land.example');
  });
});
