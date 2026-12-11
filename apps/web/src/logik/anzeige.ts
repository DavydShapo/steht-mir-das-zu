import { euroFormat, leistungsTextKey, text, type BenefitId, type Range, type Status } from '@smdz/engine';
import { engineSprache, uebersetze, type UiSprache } from '../i18n/index.ts';

/** Reihenfolge für die Anzeige: Erfolgversprechendes zuerst. */
export const STATUS_REIHENFOLGE: readonly Status[] = ['wahrscheinlich', 'moeglich', 'unklar', 'eher_nicht'];

/** Variante „im Alter“ bei der Grundsicherung. */
export type Variante = 'grundsicherungsgeld' | 'alter' | undefined;

/** Name in der UI-Sprache (Engine-Text). */
export function leistungsNameLokal(s: UiSprache, id: BenefitId, variante?: Variante): string {
  return text(engineSprache(s), leistungsTextKey({ id, ...(variante ? { variante } : {}) }, 'name'));
}

/** Kurzbeschreibung in der UI-Sprache. */
export function leistungsKurzLokal(s: UiSprache, id: BenefitId, variante?: Variante): string {
  return text(engineSprache(s), leistungsTextKey({ id, ...(variante ? { variante } : {}) }, 'kurz'));
}

/** Deutscher Name – Behörden kennen nur diesen. */
export function leistungsNameDe(id: BenefitId, variante?: Variante): string {
  return text('de', leistungsTextKey({ id, ...(variante ? { variante } : {}) }, 'name'));
}

/** Name für Fließtext/Export: lokal, bei Fremdsprache mit deutschem Namen. */
export function leistungsName(s: UiSprache, id: BenefitId, variante?: Variante): string {
  const lokal = leistungsNameLokal(s, id, variante);
  const deutsch = leistungsNameDe(id, variante);
  return lokal === deutsch ? deutsch : `${lokal} (${deutsch})`;
}

/** „etwa 120 € – 180 € im Monat“ oder undefined. */
export function betragText(s: UiSprache, r: Range | undefined): string | undefined {
  if (!r) return undefined;
  const es = engineSprache(s);
  if (r.min === 0 && r.max > 0) return uebersetze(s, 'betrag.bisZu', { betrag: euroFormat(es, r.max) });
  const betrag = r.min === r.max ? euroFormat(es, r.min) : `${euroFormat(es, r.min)} – ${euroFormat(es, r.max)}`;
  return uebersetze(s, 'betrag.etwa', { betrag });
}
