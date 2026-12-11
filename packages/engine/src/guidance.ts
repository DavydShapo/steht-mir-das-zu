import type { RuleSet } from './rules/schema.ts';
import { ortsWerte } from './rules/registry.ts';
import type { Answers, BenefitId, BenefitResult, Message } from './types.ts';
import type { MessageKey } from './messages/de.ts';
import { formatiere } from './messages/index.ts';

export interface Antragshilfe {
  readonly id: BenefitId;
  /** Wo beantragen (Text). */
  readonly wo: Message;
  /** Link zur Antragsstelle oder zum Online-Antrag. */
  readonly link: string;
  /** Ob der Link ortsgenau ist (aus Ortsdaten) oder allgemein. */
  readonly linkOrtsgenau: boolean;
  readonly unterlagen: readonly Message[];
  readonly frist: Message;
}

const LINKS: Record<BenefitId, string> = {
  wohngeld: 'https://www.bmwsb.bund.de/Webs/BMWSB/DE/themen/stadt-wohnen/wohnraumfoerderung/wohngeld/wohngeld-node.html',
  kinderzuschlag: 'https://www.arbeitsagentur.de/familie-und-kinder/kinderzuschlag-verstehen',
  bildung_teilhabe: 'https://www.arbeitsagentur.de/familie-und-kinder/bildungspaket',
  grundsicherung: 'https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/grundsicherungsgeld',
};

const m = (key: MessageKey): Message => ({ key });

/** Was man für den Antrag braucht – abhängig von den Angaben. */
function unterlagen(id: BenefitId, a: Answers): Message[] {
  const liste: MessageKey[] = ['unterlage.ausweis'];
  const hatLohn = a.erwachsene.some((e) => (e.erwerbBrutto ?? 0) > 0);
  const hatRente = a.erwachsene.some((e) => (e.rente ?? 0) > 0);
  const hatAnderes = a.erwachsene.some((e) => (e.lohnersatz ?? 0) > 0 || (e.sonstiges ?? 0) > 0) || a.kinder.some((k) => (k.unterhalt ?? 0) > 0);
  if (id !== 'bildung_teilhabe') {
    if (id !== 'kinderzuschlag') liste.push('unterlage.mietvertrag', 'unterlage.mietzahlung');
    if (hatLohn) liste.push('unterlage.einkommen');
    if (hatRente) liste.push('unterlage.rente');
    if (hatAnderes) liste.push('unterlage.weitereEinkommen');
  }
  if (id === 'kinderzuschlag') liste.push('unterlage.kindergeld', 'unterlage.mietvertrag');
  if (id === 'grundsicherung') liste.push('unterlage.kontoauszuege', 'unterlage.vermoegen');
  if (id === 'bildung_teilhabe') liste.push('unterlage.bescheid', 'unterlage.schule');
  return liste.map(m);
}

const LINK_ALTER = 'https://www.bmas.de/DE/Soziales/Sozialhilfe/Leistungen-der-Sozialhilfe/Grundsicherung-im-Alter-und-bei-Erwerbsminderung/grundsicherung-im-alter-und-bei-erwerbsminderung.html';

export function antragshilfe(
  rs: RuleSet,
  a: Answers,
  gemeindeId: string | undefined,
  id: BenefitId,
  variante?: 'grundsicherungsgeld' | 'alter',
): Antragshilfe {
  const ort = ortsWerte(rs, gemeindeId);
  const lokal = id === 'wohngeld' ? ort.wohngeldAntrag?.wert : id === 'bildung_teilhabe' ? ort.butAntrag?.wert : undefined;
  const alter = id === 'grundsicherung' && variante === 'alter';
  return {
    id,
    wo: m(alter ? 'antrag.grundsicherung.alter.wo' : (`antrag.${id}.wo` as MessageKey)),
    link: lokal ?? (alter ? LINK_ALTER : LINKS[id]),
    linkOrtsgenau: lokal !== undefined,
    unterlagen: unterlagen(id, a),
    frist: m(id === 'bildung_teilhabe' ? 'frist.but' : 'frist.abAntragsmonat'),
  };
}

/** Formloser Antrag – immer auf Deutsch, weil Behörden ihn auf Deutsch brauchen. */
export function formloserAntrag(id: BenefitId, variante?: 'grundsicherungsgeld' | 'alter'): string {
  const text = formatiere('de', { key: 'formlos.text', params: { leistung: id } });
  if (id === 'grundsicherung' && variante === 'alter') {
    return text.replaceAll(formatiere('de', { key: 'leistung.grundsicherung.name' }), formatiere('de', { key: 'leistung.grundsicherung.alter.name' }));
  }
  return text;
}

/** Für welche Leistungen lohnt sich ein Antrag? Alles außer „eher nicht“. */
export function lohntSichAntrag(r: BenefitResult): boolean {
  return r.status === 'wahrscheinlich' || r.status === 'moeglich';
}
