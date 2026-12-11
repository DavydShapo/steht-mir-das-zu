import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { berechneKiz } from './benefits/kinderzuschlag.ts';
import { berechneWohngeld } from './benefits/wohngeld.ts';
import { check } from './check.ts';
import { MATRIX } from './interactions.ts';
import { formatiere, istMessageKey } from './messages/index.ts';
import { vertiefungsfragen } from './questions.ts';
import { regeln2026 } from './rules/2026/index.ts';
import { haushalte, STICHTAG } from './test-support/haushalte.ts';
import { BENEFIT_IDS, type BenefitId, type BenefitResult, type Status } from './types.ts';

/**
 * Eigenschafts-Tests: Für tausende zufällige Haushalte müssen die
 * Grundregeln IMMER gelten. Die Wechselwirkungs-Regeln werden direkt aus der
 * Matrix abgeleitet – jede neue Beziehung wird automatisch mitgeprüft.
 */
const RUNS = { numRuns: 1500 };
const aktiv = (s: Status) => s === 'wahrscheinlich' || s === 'moeglich';
const STAERKE: Record<Status, number> = { unklar: -1, eher_nicht: 0, moeglich: 1, wahrscheinlich: 2 };

describe('Invarianten für alle Haushalte', () => {
  it('Grundsätze: nie „sicher“, Einschätzung ≤ möglich, Quellen, Beträge, Texte', () => {
    fc.assert(
      fc.property(haushalte, (a) => {
        const r = check(a, STICHTAG);
        expect(r.leistungen.map((l) => l.id)).toEqual([...BENEFIT_IDS]);
        for (const l of r.leistungen) {
          expect(['wahrscheinlich', 'moeglich', 'eher_nicht', 'unklar']).toContain(l.status);
          if (l.einschaetzung) expect(STAERKE[l.status]).toBeLessThanOrEqual(STAERKE.moeglich);
          expect(l.quellen.length).toBeGreaterThan(0);
          for (const q of l.quellen) expect(q.gueltigAb <= r.regeln.gueltigBis).toBe(true);
          if (l.betragMonat) {
            expect(aktiv(l.status)).toBe(true);
            expect(l.betragMonat.min).toBeGreaterThanOrEqual(0);
            expect(l.betragMonat.min).toBeLessThanOrEqual(l.betragMonat.max);
            expect(Number.isFinite(l.betragMonat.max)).toBe(true);
          }
          if (l.status !== 'unklar') expect(l.gruende.length).toBeGreaterThan(0);
          for (const m of [...l.gruende, ...l.annahmen, ...l.wechselwirkungen]) {
            expect(istMessageKey(m.key), m.key).toBe(true);
            expect(formatiere('de', m)).not.toMatch(/\{\w+(:\w+)?\}/);
            expect(formatiere('en', m)).not.toMatch(/\{\w+(:\w+)?\}/);
          }
        }
      }),
      RUNS,
    );
  });

  it('Wechselwirkungen aus der Matrix gelten immer', () => {
    fc.assert(
      fc.property(haushalte, (a) => {
        const res = Object.fromEntries(check(a, STICHTAG).leistungen.map((l) => [l.id, l])) as Record<BenefitId, BenefitResult>;
        for (const A of BENEFIT_IDS) {
          for (const B of BENEFIT_IDS) {
            if (A === B) continue;
            const w = (MATRIX[A] as Record<string, { beziehung: string }>)[B]!;
            const ra = res[A];
            const rb = res[B];
            if (w.beziehung === 'vorrang' || w.beziehung === 'schliesst_aus') {
              // Nie beide wahrscheinlich; wenn beide in Frage kommen, steht das als Hinweis da.
              expect(ra.status === 'wahrscheinlich' && rb.status === 'wahrscheinlich', `${A} & ${B}`).toBe(false);
              if (aktiv(ra.status) && aktiv(rb.status)) {
                expect(ra.wechselwirkungen.length, `${A} ohne Hinweis`).toBeGreaterThan(0);
                expect(rb.wechselwirkungen.length, `${B} ohne Hinweis`).toBeGreaterThan(0);
              }
            }
            if (w.beziehung === 'braucht_basis' && aktiv(ra.status)) {
              // A braucht eine Basis B, die mindestens so stark ist – oder ist eine Einschätzung.
              const basen = BENEFIT_IDS.filter((x) => (MATRIX[A] as Record<string, { beziehung: string }>)[x]?.beziehung === 'braucht_basis');
              const besteBasis = Math.max(...basen.map((x) => STAERKE[res[x].status]));
              expect(besteBasis >= STAERKE[ra.status] || ra.einschaetzung, `${A} ohne Basis`).toBe(true);
            }
          }
        }
      }),
      RUNS,
    );
  });

  it('Verweis auf Grundsicherung nur, wenn Grundsicherung auch in Frage kommt', () => {
    const verweise = ['ww.grundsicherungStattWohngeld', 'ww.kizReichtNicht', 'ww.wahlrecht', 'ww.wahlrechtWohngeld'];
    fc.assert(
      fc.property(haushalte, (a) => {
        const res = check(a, STICHTAG).leistungen;
        const gs = res.find((l) => l.id === 'grundsicherung')!;
        for (const l of res) if (l.wechselwirkungen.some((w) => verweise.includes(w.key))) expect(aktiv(gs.status), l.id).toBe(true);
      }),
      RUNS,
    );
  });

  it('„wahrscheinlich“ beruht nie auf einer ergebnisrelevanten Schätzung', () => {
    const relevant = ['annahme.nettoGeschaetzt', 'annahme.kindergeldVolljaehrig', 'annahme.heizkostenGeschaetzt', 'annahme.volljaehrigSchule'];
    fc.assert(
      fc.property(haushalte, (a) => {
        for (const l of check(a, STICHTAG).leistungen) {
          // Wohngeld hängt nicht von Netto/Heizkosten ab; laufender Bezug ist eine Tatsache, keine Schätzung.
          if (l.status !== 'wahrscheinlich' || l.id === 'wohngeld' || (l.id === 'grundsicherung' && a.bezugGrundsicherung === 'ja')) continue;
          for (const an of l.annahmen) expect(relevant, `${l.id}: ${an.key}`).not.toContain(an.key);
        }
      }),
      RUNS,
    );
  });

  it('Stabilität: Ein echtes Netto innerhalb der geschätzten Spanne macht aus „eher nicht“ nie „wahrscheinlich“', () => {
    fc.assert(
      fc.property(haushalte, fc.double({ min: 0, max: 1, noNaN: true }), (a, f) => {
        const ohneNetto = { ...a, erwachsene: a.erwachsene.map(({ erwerbNetto: _n, ...rest }) => rest) };
        const vorher = check(ohneNetto, STICHTAG).leistungen;
        const mitNetto = {
          ...ohneNetto,
          erwachsene: ohneNetto.erwachsene.map((e) => {
            const b = e.erwerbBrutto ?? 0;
            if (b <= 603) return e;
            const [lo, hi] = b <= 2000 ? [0.8, 0.95] : [0.65, 0.85];
            return { ...e, erwerbNetto: b * (lo + (hi - lo) * f) };
          }),
        };
        const nachher = check(mitNetto, STICHTAG).leistungen;
        vorher.forEach((v, i) => {
          if (v.status === 'eher_nicht') expect(nachher[i]!.status, v.id).not.toBe('wahrscheinlich');
        });
      }),
      RUNS,
    );
  });

  it('Leistungen für Kinder nur mit Kindern', () => {
    fc.assert(
      fc.property(haushalte, (a) => {
        const r = check(a, STICHTAG);
        const kiz = r.leistungen.find((l) => l.id === 'kinderzuschlag')!;
        const but = r.leistungen.find((l) => l.id === 'bildung_teilhabe')!;
        if (!a.kinder.some((k) => k.alter < 25)) {
          expect(aktiv(kiz.status)).toBe(false);
          expect(aktiv(but.status)).toBe(false);
        }
      }),
      RUNS,
    );
  });

  it('deterministisch und ohne Seiteneffekte auf die Eingabe', () => {
    fc.assert(
      fc.property(haushalte, (a) => {
        const kopie = structuredClone(a);
        const r1 = check(a, STICHTAG);
        const r2 = check(a, STICHTAG);
        expect(r2).toEqual(r1);
        expect(a).toEqual(kopie);
      }),
      { numRuns: 300 },
    );
  });

  it('Vertiefungsfragen sind immer Stufe-2-Fragen ohne Doppelte', () => {
    fc.assert(
      fc.property(haushalte, (a) => {
        const f = vertiefungsfragen(check(a, STICHTAG));
        expect(new Set(f).size).toBe(f.length);
        expect(f).not.toContain('plz');
      }),
      { numRuns: 300 },
    );
  });
});

describe('Monotonie (mehr Einkommen ⇒ nie mehr Geld)', () => {
  const personen = fc.integer({ min: 1, max: 14 });
  const stufe = fc.integer({ min: 1, max: 7 });
  const geld = fc.integer({ min: 0, max: 80000 });

  it('Wohngeld fällt mit dem Einkommen', () => {
    fc.assert(
      fc.property(personen, stufe, fc.integer({ min: 0, max: 2500 }), geld, fc.integer({ min: 1, max: 20000 }), (n, s, miete, y, plus) => {
        const a = berechneWohngeld(regeln2026, { personen: n, mietstufe: s, miete, jahreseinkommen: y });
        const b = berechneWohngeld(regeln2026, { personen: n, mietstufe: s, miete, jahreseinkommen: y + plus });
        expect(b.wohngeld).toBeLessThanOrEqual(a.wohngeld);
      }),
      { numRuns: 3000 },
    );
  });

  it('Wohngeld steigt mit der Miete (bis zum Höchstbetrag) und mit der Mietenstufe', () => {
    fc.assert(
      fc.property(personen, fc.integer({ min: 1, max: 6 }), fc.integer({ min: 0, max: 2500 }), fc.integer({ min: 1, max: 500 }), geld, (n, s, miete, plus, y) => {
        const a = berechneWohngeld(regeln2026, { personen: n, mietstufe: s, miete, jahreseinkommen: y });
        expect(berechneWohngeld(regeln2026, { personen: n, mietstufe: s, miete: miete + plus, jahreseinkommen: y }).wohngeld).toBeGreaterThanOrEqual(a.wohngeld);
        expect(berechneWohngeld(regeln2026, { personen: n, mietstufe: s + 1, miete, jahreseinkommen: y }).wohngeld).toBeGreaterThanOrEqual(a.wohngeld);
      }),
      { numRuns: 3000 },
    );
  });

  it('Kinderzuschlag fällt mit dem Elterneinkommen und ist höchstens 297 € je Kind', () => {
    fc.assert(
      fc.property(fc.integer({ min: 600, max: 6000 }), fc.integer({ min: 1, max: 1000 }), fc.integer({ min: 1, max: 4 }), fc.integer({ min: 200, max: 1500 }), (netto, plus, kinder, miete) => {
        const mk = (n: number) => ({
          erwachsene: [{ erwerbBrutto: Math.round(n * 1.3), erwerbNetto: n }],
          kinder: Array.from({ length: kinder }, (_, i) => ({ alter: 2 + i * 3 })),
          wohnform: 'miete' as const,
          kaltmiete: miete,
          heizkosten: 100,
        });
        const a = berechneKiz(regeln2026, mk(netto));
        const b = berechneKiz(regeln2026, mk(netto + plus));
        expect(b.kiz.max).toBeLessThanOrEqual(a.kiz.max);
        expect(a.kiz.max).toBeLessThanOrEqual(297 * kinder);
      }),
      { numRuns: 2000 },
    );
  });
});
