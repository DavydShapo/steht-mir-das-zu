import type { IsoDate, Message } from '../types.ts';
import { regeln2026 } from './2026/index.ts';
import type { OrtsEbene, OrtsWerte, Param, RuleSet } from './schema.ts';

/** Alle bekannten Regelwerke, ältestes zuerst. */
export const ALLE_REGELWERKE: readonly RuleSet[] = [regeln2026];

export interface RegelwerkAuswahl {
  readonly regeln: RuleSet;
  /** Zusätzliche Hinweise, z. B. wenn der Stichtag außerhalb liegt. */
  readonly hinweise: readonly Message[];
}

/**
 * Wählt das Regelwerk für einen Stichtag. Liegt der Stichtag nach dem letzten
 * bekannten Regelwerk, wird das letzte benutzt und ein Hinweis erzeugt.
 */
export function regelwerkFuer(stichtag: IsoDate, regelwerke: readonly RuleSet[] = ALLE_REGELWERKE): RegelwerkAuswahl {
  const passend = regelwerke.find((r) => r.gueltigAb <= stichtag && stichtag <= r.gueltigBis);
  if (passend) return { regeln: passend, hinweise: [] };
  const letztes = regelwerke[regelwerke.length - 1];
  const erstes = regelwerke[0];
  if (!letztes || !erstes) throw new Error('Kein Regelwerk vorhanden');
  if (stichtag > letztes.gueltigBis) {
    return { regeln: letztes, hinweise: [{ key: 'regeln.hinweis.veraltet', params: { bis: letztes.gueltigBis } }] };
  }
  return { regeln: erstes, hinweise: [{ key: 'regeln.hinweis.zuFrueh', params: { ab: erstes.gueltigAb } }] };
}

/** Findet Gemeinden, deren PLZ-Bereich die PLZ enthält. */
export function gemeindenFuerPlz(regeln: RuleSet, plz: string): OrtsEbene[] {
  if (!/^\d{5}$/.test(plz)) return [];
  return regeln.orte.filter((o) => o.level === 'kommune' && (o.plz ?? []).some(([von, bis]) => von <= plz && plz <= bis));
}

export function ortById(regeln: RuleSet, id: string): OrtsEbene | undefined {
  return regeln.orte.find((o) => o.id === id);
}

/** Pfad im Baum von der Kommune bis zum Land (Kommune zuerst). */
export function ortsPfad(regeln: RuleSet, id: string): OrtsEbene[] {
  const pfad: OrtsEbene[] = [];
  let aktuell = ortById(regeln, id);
  const gesehen = new Set<string>();
  while (aktuell && !gesehen.has(aktuell.id)) {
    gesehen.add(aktuell.id);
    pfad.push(aktuell);
    aktuell = aktuell.parent === 'bund' ? undefined : ortById(regeln, aktuell.parent);
  }
  return pfad;
}

type AufgeloesteWerte = { [K in keyof OrtsWerte]?: OrtsWerte[K] extends Param<infer T> | undefined ? Param<T> : never };

/**
 * Löst Ortswerte entlang des Baums auf: Kommune überschreibt Land,
 * Land überschreibt Bund (Bund hat keine Ortswerte).
 */
export function ortsWerte(regeln: RuleSet, id: string | undefined): AufgeloesteWerte {
  if (!id) return {};
  const pfad = ortsPfad(regeln, id).reverse(); // Land zuerst, Kommune zuletzt
  const ergebnis: Record<string, unknown> = {};
  for (const ebene of pfad) {
    for (const [k, v] of Object.entries(ebene.werte)) if (v !== undefined) ergebnis[k] = v;
  }
  return ergebnis as AufgeloesteWerte;
}
