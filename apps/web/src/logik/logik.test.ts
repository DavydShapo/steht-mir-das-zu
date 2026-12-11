import { describe, expect, it } from 'vitest';
import { check } from '@smdz/engine';
import { de } from '../i18n/de.ts';
import { en } from '../i18n/en.ts';
import { browserSprache, engineSprache, uebersetze } from '../i18n/index.ts';
import { START, weiter, zurueck, zusatzfragen } from './ablauf.ts';
import { leererEntwurf, leseBetrag, zuAntworten } from './entwurf.ts';
import { lade, loesche, speichere, SPEICHER_SCHLUESSEL, type Ablage } from './speicher.ts';
import { validiere } from './validierung.ts';

function speicherAttrappe(): Ablage & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return {
    daten,
    getItem: (k) => daten.get(k) ?? null,
    setItem: (k, v) => void daten.set(k, v),
    removeItem: (k) => void daten.delete(k),
  };
}

describe('Beträge lesen', () => {
  it.each([
    ['450', 450],
    ['450,50', 450.5],
    ['1.200,50', 1200.5],
    ['1,200.50', 1200.5],
    ['1200.5', 1200.5],
    ['  750 € ', 750],
  ])('%s → %d', (roh, zahl) => expect(leseBetrag(roh)).toBe(zahl));
  it('leer ist undefined, Unsinn ist NaN', () => {
    expect(leseBetrag('')).toBeUndefined();
    expect(leseBetrag('abc')).toBeNaN();
    expect(leseBetrag('-5')).toBeNaN();
  });
});

describe('Entwurf → Engine-Antworten', () => {
  it('übernimmt nur gültige Werte und nur so viele Erwachsene wie angegeben', () => {
    const e = leererEntwurf();
    e.plz = '10115';
    e.gemeindeId = 'berlin';
    e.haushalt = 'allein';
    e.personen[0]!.alter = '30';
    e.personen[0]!.brutto = '1.500';
    e.personen[1]!.alter = '40';
    e.kinder = [{ alter: '5', unterhalt: 'x', betreuung: 'kita' }];
    e.mietstufe = 'unbekannt';
    const a = zuAntworten(e);
    expect(a.erwachsene).toEqual([{ alter: 30, erwerbBrutto: 1500 }]);
    expect(a.kinder).toEqual([{ alter: 5, betreuung: 'kita' }]);
    expect(a.mietstufeManuell).toBeUndefined();
    expect('kaltmiete' in a).toBe(false);
  });
});

describe('Validierung', () => {
  it('PLZ braucht 5 Ziffern und bei Treffern eine Bestätigung', () => {
    const e = leererEntwurf();
    e.plz = '123';
    expect(validiere('plz', e, { plzTreffer: 0 })[0]?.key).toBe('fehler.plz');
    e.plz = '10115';
    expect(validiere('plz', e, { plzTreffer: 1 })[0]?.key).toBe('fehler.ort');
    expect(validiere('plz', e, { plzTreffer: 0 })).toEqual([]);
  });
  it('Miete ist bei Miete Pflicht, bei „anders“ freiwillig', () => {
    const e = leererEntwurf();
    e.wohnform = 'miete';
    expect(validiere('kaltmiete', e, { plzTreffer: 0 })).toHaveLength(1);
    e.wohnform = 'sonstiges';
    expect(validiere('kaltmiete', e, { plzTreffer: 0 })).toEqual([]);
  });
});

describe('Ablauf', () => {
  it('geht vor und zurück durch alle Phasen', () => {
    let p = weiter(START, []);
    for (let i = 0; i < 9; i++) p = weiter(p, ['netto']);
    expect(p).toEqual({ art: 'ueberblick' });
    expect(weiter(p, ['netto'])).toEqual({ art: 'vertiefung', index: 0 });
    expect(weiter(p, [])).toEqual({ art: 'ergebnis' });
    expect(zurueck({ art: 'ergebnis' }, [])).toEqual({ art: 'ueberblick' });
    expect(zurueck({ art: 'basis', index: 0 }, [])).toEqual(START);
  });
  it('ergänzt Heizkosten, wenn die Engine sie geschätzt hat', () => {
    const r = check(
      { erwachsene: [{ alter: 30, erwerbBrutto: 1500 }], kinder: [{ alter: 4 }], wohnform: 'miete', kaltmiete: 600, plz: '10115', gemeindeId: 'berlin', bezugGrundsicherung: 'nein' },
      '2026-12-11',
    );
    expect(zusatzfragen(r)).toContain('heizkosten');
  });
});

describe('Speicher', () => {
  it('speichert, lädt bereinigt und löscht', () => {
    const s = speicherAttrappe();
    const entwurf = leererEntwurf();
    entwurf.plz = '10115';
    speichere(s, { version: 1, gespeichertAm: '2026-12-11T10:00:00Z', sprache: 'en', theme: 'dunkel', entwurf, phase: { art: 'basis', index: 2 }, vertiefung: ['netto'] });
    const geladen = lade(s);
    expect(geladen?.entwurf.plz).toBe('10115');
    expect(geladen?.sprache).toBe('en');
    loesche(s);
    expect(s.daten.has(SPEICHER_SCHLUESSEL)).toBe(false);
  });
  it('ignoriert kaputte oder fremde Daten', () => {
    const s = speicherAttrappe();
    s.setItem(SPEICHER_SCHLUESSEL, '{kaputt');
    expect(lade(s)).toBeUndefined();
    s.setItem(SPEICHER_SCHLUESSEL, JSON.stringify({ version: 1, entwurf: { haushalt: 'drei', kinder: 'x' }, phase: { art: 'hack' } }));
    const g = lade(s);
    expect(g?.entwurf.haushalt).toBe('');
    expect(g?.entwurf.kinder).toEqual([]);
    expect(g?.phase).toEqual(START);
  });
});

describe('i18n', () => {
  it('Englisch hat alle Schlüssel', () => expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort()));
  it('fällt für fehlende Sprachen auf Deutsch zurück', () => {
    expect(uebersetze('tr', 'nav.weiter')).toBe('Weiter');
    expect(engineSprache('ar')).toBe('de');
    expect(browserSprache(['fr-FR', 'en-US'])).toBe('en');
  });
  it('setzt Platzhalter ein', () => expect(uebersetze('de', 'fortschritt.frage', { n: 2, gesamt: 9 })).toBe('Frage 2 von 9'));
});
