import { describe, expect, it } from 'vitest';
import { regeln2026 } from '../rules/2026/index.ts';
import { check } from '../check.ts';
import { haushalt, STICHTAG } from '../test-support/haushalte.ts';
import { berechneWohngeld, wohngeldEinkommenPerson, wohngeldJahreseinkommen } from './wohngeld.ts';

const rs = regeln2026;
const wg = (a: Parameters<typeof check>[0]) => check(a, STICHTAG).leistungen.find((l) => l.id === 'wohngeld')!;

/**
 * Referenzwerte, von Hand nach § 19 WoGG / Anlage 1–3 gerechnet (Werte 2025/2026):
 * M = min(Miete, Höchstbetrag + Klimakomponente) + Heizkostenentlastung
 * Y = Jahreseinkommen / 12
 * W = 1,15 · (M − (a + b·M + c·Y) · Y), auf volle Euro gerundet.
 *
 * Offen: Abgleich mit dem offiziellen Wohngeldrechner des Bundes (aus der
 * Entwicklungsumgebung nicht erreichbar) – siehe docs/regeln-pflegen.md.
 */
describe('Wohngeldformel (Referenzfälle)', () => {
  it.each([
    // name, Personen, Stufe, Miete, Jahreseinkommen, M, Y, Wohngeld
    ['A Rentnerin, Stufe III', 1, 3, 450, (12000 - 102) * 0.9, 560.4, 892.35, 290],
    ['B Familie 4 P., Stufe IV, Miete über Höchstbetrag', 4, 4, 900, (30000 - 1230) * 0.7, 1090.2, 1678.25, 722],
    ['C Alleinerziehend, Stufe VI', 2, 6, 750, (21600 - 1230) * 0.7 + 3600 - 1320, 892.6, 1378.25, 407],
    ['D 1 P., Stufe VII, Miete über Höchstbetrag', 1, 7, 900, (19200 - 1230) * 0.7, 806.6, 1048.25, 361],
    ['E 3 P., Stufe I, hohes Einkommen', 3, 1, 600, (38400 - 1230) * 0.7, 720.8, 2168.25, 122],
  ] as const)('%s', (_n, personen, mietstufe, miete, jahreseinkommen, M, Y, wohngeld) => {
    const r = berechneWohngeld(rs, { personen, mietstufe, miete, jahreseinkommen });
    expect(r.M).toBeCloseTo(M, 6);
    expect(r.Y).toBeCloseTo(Y, 6);
    expect(r.wohngeld).toBe(wohngeld);
  });

  it('Mindestwerte für M und Y (Anlage 3) greifen', () => {
    const r = berechneWohngeld(rs, { personen: 1, mietstufe: 1, miete: 0, jahreseinkommen: 0 });
    // M = 0 + 110,40 Heizkostenentlastung (> Mindestwert 54); Y = Mindestwert 396
    expect(r.M).toBeCloseTo(110.4, 6);
    expect(r.Y).toBe(396);
  });

  it('Bagatellgrenze: unter 10 € wird nichts gezahlt (§ 21 WoGG)', () => {
    // Einkommen suchen, bei dem das Wohngeld genau unter 10 € fällt.
    let jahr = 12000;
    while (berechneWohngeld(rs, { personen: 1, mietstufe: 3, miete: 450, jahreseinkommen: jahr }).roh >= 10) jahr += 12;
    const drunter = berechneWohngeld(rs, { personen: 1, mietstufe: 3, miete: 450, jahreseinkommen: jahr });
    const drueber = berechneWohngeld(rs, { personen: 1, mietstufe: 3, miete: 450, jahreseinkommen: jahr - 12 });
    expect(drunter.roh).toBeLessThan(10);
    expect(drunter.wohngeld).toBe(0);
    expect(drueber.wohngeld).toBeGreaterThanOrEqual(10);
  });

  it('Höchstbetrag deckelt: Miete über Höchstbetrag ändert nichts', () => {
    const a = berechneWohngeld(rs, { personen: 2, mietstufe: 2, miete: 2000, jahreseinkommen: 15000 });
    const b = berechneWohngeld(rs, { personen: 2, mietstufe: 2, miete: 493 + 24.8, jahreseinkommen: 15000 });
    expect(a.wohngeld).toBe(b.wohngeld);
  });

  it('ab 6 Personen: Mehrbetrag je weitere Person', () => {
    const r = berechneWohngeld(rs, { personen: 7, mietstufe: 1, miete: 5000, jahreseinkommen: 20000 });
    expect(r.hoechstbetrag).toBeCloseTo(694 + 2 * 82 + 39.2 + 2 * 4.8, 6);
  });

  it('ab 13 Personen: 65 € Zuschlag je weitere Person', () => {
    // Gleiche Miete unterhalb beider Höchstbeträge → Unterschied nur durch Zuschlag und Heizkostenentlastung.
    const zwoelf = berechneWohngeld(rs, { personen: 12, mietstufe: 4, miete: 1000, jahreseinkommen: 30000 });
    const vierzehn = berechneWohngeld(rs, { personen: 14, mietstufe: 4, miete: 1000, jahreseinkommen: 30000 });
    const heizDiff = 2 * 27.6;
    const formel12 = Math.round(1.15 * (zwoelf.M + heizDiff - (-0.12 + 1.107e-4 * (zwoelf.M + heizDiff) + 2.21e-5 * zwoelf.Y) * zwoelf.Y));
    expect(zwoelf.wohngeld).toBeGreaterThan(0);
    expect(vierzehn.wohngeld).toBe(Math.min(formel12 + 2 * 65, vierzehn.M));
  });
});

describe('Einkommen nach WoGG', () => {
  it('Arbeitnehmer: Werbungskosten 1.230 €, 30 % Abzug', () => {
    const r = wohngeldEinkommenPerson(rs, { erwerbBrutto: 2000 });
    expect(r.abzugProzent).toBe(30);
    expect(r.jahr).toBeCloseTo((24000 - 1230) * 0.7, 6);
  });
  it('Minijob (bis 603 €): nur Rentenversicherung, 10 %; bis ca. 1.350 € keine Lohnsteuer, 20 %', () => {
    expect(wohngeldEinkommenPerson(rs, { erwerbBrutto: 603 }).abzugProzent).toBe(10);
    expect(wohngeldEinkommenPerson(rs, { erwerbBrutto: 604 }).abzugProzent).toBe(20);
    expect(wohngeldEinkommenPerson(rs, { erwerbBrutto: 1350 }).abzugProzent).toBe(20);
    expect(wohngeldEinkommenPerson(rs, { erwerbBrutto: 1351 }).abzugProzent).toBe(30);
  });
  it('Rente: Pauschbetrag 102 €, 10 % (Kranken-/Pflegeversicherung)', () => {
    const r = wohngeldEinkommenPerson(rs, { rente: 1000 });
    expect(r.abzugProzent).toBe(10);
    expect(r.jahr).toBeCloseTo((12000 - 102) * 0.9, 6);
  });
  it('Arbeitslosengeld: kein Abzug (Beiträge zahlt die Agentur)', () => {
    expect(wohngeldEinkommenPerson(rs, { lohnersatz: 1000 }).abzugProzent).toBe(0);
  });
  it('Freibeträge: Alleinerziehend 1.320 €, Schwerbehinderung 1.800 €', () => {
    const a = haushalt({ erwachsene: [{ erwerbBrutto: 2000, schwerbehindert: true }], kinder: [{ alter: 10 }] });
    expect(wohngeldJahreseinkommen(rs, a).freibetraege).toBe(1320 + 1800);
    const b = haushalt({ erwachsene: [{ erwerbBrutto: 2000 }], kinder: [{ alter: 18 }] });
    expect(wohngeldJahreseinkommen(rs, b).freibetraege).toBe(0);
  });
  it('Unterhalt für Kinder zählt als Einkommen, Kindergeld nicht', () => {
    const a = haushalt({ erwachsene: [{}, {}], kinder: [{ alter: 10, unterhalt: 100 }] });
    expect(wohngeldJahreseinkommen(rs, a).jahr).toBe(1200);
  });
});

describe('Wohngeld-Bewertung', () => {
  it('Referenzfall A in Dortmund: wahrscheinlich, 290 €', () => {
    const r = wg(haushalt({ plz: '44137', erwachsene: [{ alter: 72, rente: 1000 }], kaltmiete: 450 }));
    expect(r.status).toBe('wahrscheinlich');
    expect(r.betragMonat).toEqual({ min: 290, max: 290 });
    expect(r.einschaetzung).toBe(false);
    expect(r.quellen.map((q) => q.id)).toEqual(expect.arrayContaining(['wogg_19', 'wogv_anlage']));
  });
  it('hohes Einkommen: eher nicht', () => {
    expect(wg(haushalt({ plz: '80331', erwachsene: [{ erwerbBrutto: 6000 }], kaltmiete: 1200 })).status).toBe('eher_nicht');
  });
  it('fehlende Miete: unklar mit offener Frage', () => {
    const r = wg(haushalt({ erwachsene: [{ rente: 900 }] }));
    expect(r.status).toBe('unklar');
    expect(r.offeneFragen).toContain('kaltmiete');
  });
  it('Eigentum: unklar (Lastenzuschuss nicht berechnet)', () => {
    expect(wg(haushalt({ wohnform: 'eigentum', erwachsene: [{ rente: 900 }] })).status).toBe('unklar');
  });
  it('Manuelle Mietenstufe schlägt Ortsdaten', () => {
    const a = haushalt({ plz: '80331', mietstufeManuell: 1, erwachsene: [{ rente: 1000 }], kaltmiete: 450 });
    expect(check(a, STICHTAG).ort).toMatchObject({ mietstufe: 1, mietstufeHerkunft: 'manuell' });
  });
});
