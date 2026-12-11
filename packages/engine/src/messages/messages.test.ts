import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { de } from './de.ts';
import { en } from './en.ts';
import { euroFormat, formatiere, istMessageKey } from './index.ts';
import { formloserAntrag } from '../guidance.ts';
import { BENEFIT_IDS } from '../types.ts';

function quelltexte(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return quelltexte(p);
    return p.endsWith('.ts') && !p.endsWith('.test.ts') ? [readFileSync(p, 'utf8')] : [];
  });
}

describe('Texte', () => {
  it('jeder im Code benutzte Schlüssel existiert', () => {
    const src = quelltexte(join(import.meta.dirname, '..')).join('\n');
    const keys = [...src.matchAll(/'((?:annahme|but|grund|gs|kiz|matrix|regeln|wohngeld|ww|antrag|frist|unterlage|formlos|leistung|status)\.[\w.]+)'/g)].map((m) => m[1]!);
    expect(keys.length).toBeGreaterThan(30);
    for (const k of keys) expect(istMessageKey(k), k).toBe(true);
  });

  it('Englisch hat dieselben Platzhalter wie Deutsch', () => {
    const ph = (s: string) => [...s.matchAll(/\{[\w:]+\}/g)].map((m) => m[0]).sort();
    for (const k of Object.keys(de) as (keyof typeof de)[]) expect(ph(en[k]), k).toEqual(ph(de[k]));
  });

  it('jede Leistung hat Namen, Kurztext und Antragsort', () => {
    for (const id of BENEFIT_IDS) for (const s of ['name', 'kurz']) expect(istMessageKey(`leistung.${id}.${s}`)).toBe(true);
    for (const id of BENEFIT_IDS) expect(istMessageKey(`antrag.${id}.wo`)).toBe(true);
  });

  it('Spanne und Euro werden sprachgerecht formatiert', () => {
    expect(formatiere('de', { key: 'gs.luecke', params: { betragMin: 10, betragMax: 10 } })).toBe('Es fehlen etwa 10\u00a0€ im Monat.');
    expect(formatiere('de', { key: 'gs.luecke', params: { betragMin: 10, betragMax: 1200 } })).toBe('Es fehlen etwa 10\u00a0€ – 1.200\u00a0€ im Monat.');
    expect(euroFormat('en', 19.2)).toBe('€19.20');
    expect(formatiere('de', { key: 'regeln.hinweis.veraltet', params: { bis: '2026-12-31' } })).toContain('31. Dezember 2026');
    expect(formatiere('en', { key: 'regeln.hinweis.veraltet', params: { bis: '2026-12-31' } })).toContain('31 December 2026');
  });

  it('formloser Antrag ist immer Deutsch und nennt die Leistung', () => {
    expect(formloserAntrag('wohngeld')).toMatch(/^Antrag auf Wohngeld\n/);
    expect(formloserAntrag('bildung_teilhabe')).toContain('hiermit beantrage ich Bildungs- und Teilhabepaket');
    expect(formloserAntrag('grundsicherung', 'alter')).toMatch(/^Antrag auf Grundsicherung im Alter\n/);
  });
});
