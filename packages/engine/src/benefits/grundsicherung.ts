import {
  addR,
  bereinigtesEinkommen,
  kindergeldKinder,
  mehrbedarfAlleinerziehend,
  num,
  punkt,
  regelbedarfEltern,
  regelbedarfKind,
  subR,
  warmmiete,
} from '../household.ts';
import type { RuleSet } from '../rules/schema.ts';
import { euro, neuesTeilergebnis, type Teilergebnis } from '../status.ts';
import type { Answers, Range } from '../types.ts';

export type GrundsicherungVariante = 'grundsicherungsgeld' | 'alter';

export interface GrundsicherungRechnung {
  readonly variante: GrundsicherungVariante;
  readonly bedarf: number;
  /** Einkommen inkl. Kindergeld und Unterhalt, ohne Wohngeld und KiZ. */
  readonly einkommen: Range;
  /** Bedarf − Einkommen (positiv = Lücke). */
  readonly luecke: Range;
}

export function variante(rs: RuleSet, a: Answers): GrundsicherungVariante {
  return a.erwachsene.some((e) => (e.alter ?? 0) >= rs.grundsicherung.regelaltersgrenze.wert) ? 'alter' : 'grundsicherungsgeld';
}

/** Bedarf und Einkommen nach SGB II / SGB XII (stark vereinfacht). */
export function berechneGrundsicherung(rs: RuleSet, a: Answers): GrundsicherungRechnung {
  const gs = rs.grundsicherung;
  const kinderBedarf = a.kinder.reduce((s, k) => s + regelbedarfKind(gs, k.alter), 0);
  const bedarf = regelbedarfEltern(gs, a.erwachsene.length) + kinderBedarf + mehrbedarfAlleinerziehend(gs, a) + warmmiete(rs, a).betrag;

  const mitKind = a.kinder.length > 0;
  let einkommen: Range = punkt(0);
  for (const e of a.erwachsene) einkommen = addR(einkommen, bereinigtesEinkommen(rs, e, mitKind).betrag);
  const kg = kindergeldKinder(a.kinder, rs.kinderzuschlag.altersgrenze.wert);
  const kindergeld = (kg.sicher.length + kg.unklar.length) * gs.kindergeld.wert;
  const unterhalt = a.kinder.reduce((s, k) => s + num(k.unterhalt), 0);
  einkommen = addR(einkommen, punkt(kindergeld + unterhalt));
  return { variante: variante(rs, a), bedarf, einkommen, luecke: subR(punkt(bedarf), einkommen) };
}

/**
 * Vorläufige Bewertung der Grundsicherung. Ob sie wirklich in Frage kommt,
 * entscheidet erst die Wechselwirkungs-Prüfung (Vorrang von Wohngeld/KiZ).
 */
export function pruefeGrundsicherung(rs: RuleSet, a: Answers): { teil: Teilergebnis; rechnung?: GrundsicherungRechnung } {
  const t = neuesTeilergebnis('grundsicherung');
  t.quellen.push('regelbedarf_2026', 'sgb2_11b');
  if (a.erwachsene.length === 0) {
    t.gruende.push({ key: 'grund.angabenFehlen' });
    t.offeneFragen.push('haushalt');
    return { teil: t };
  }
  if (a.kaltmiete === undefined && a.wohnform === 'miete') {
    t.gruende.push({ key: 'grund.angabenFehlen' });
    t.offeneFragen.push('kaltmiete');
    return { teil: t };
  }
  const r = berechneGrundsicherung(rs, a);
  t.quellen.push(r.variante === 'alter' ? 'sgb12_41' : 'grundsicherungsgeld');
  if (a.kinder.length > 0) t.quellen.push('kindergeld_2026');
  if (r.variante === 'alter') t.annahmen.push({ key: 'annahme.grundsicherungAlterVereinfacht' });
  t.annahmen.push(...warmmiete(rs, a).annahmen);
  if (a.heizkosten === undefined) t.offeneFragen.push('heizkosten');
  if (a.erwachsene.some((e) => (e.erwerbBrutto ?? 0) > 0 && e.erwerbNetto === undefined)) t.offeneFragen.push('netto');
  // Ob die Miete „angemessen“ ist, legt jede Kommune selbst fest → immer Einschätzung.
  t.annahmen.push({ key: 'annahme.mieteAngemessen' });
  t.einschaetzung = true;

  t.gruende.push({ key: 'gs.rechnung', params: { bedarf: euro(r.bedarf), einkommen: euro((r.einkommen.min + r.einkommen.max) / 2) } });
  if (a.vermoegenHoch === 'ja') {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'grund.vermoegen' });
    return { teil: t, rechnung: r };
  }
  if (r.luecke.max <= 0) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'gs.einkommenReicht' });
  } else {
    t.status = 'moeglich';
    t.betrag = { min: euro(Math.max(0, r.luecke.min)), max: euro(r.luecke.max) };
    t.gruende.push({ key: 'gs.luecke', params: { betragMin: euro(Math.max(0, r.luecke.min)), betragMax: euro(r.luecke.max) } });
  }
  if (a.vermoegenHoch === undefined) t.offeneFragen.push('vermoegen');
  return { teil: t, rechnung: r };
}
