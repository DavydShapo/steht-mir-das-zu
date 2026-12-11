import {
  addR,
  bereinigtesEinkommen,
  kindergeldKinder,
  mehrbedarfAlleinerziehend,
  num,
  personenImHaushalt,
  punkt,
  regelbedarfEltern,
  regelbedarfKind,
  subR,
  warmmiete,
} from '../household.ts';
import type { RuleSet } from '../rules/schema.ts';
import { euro, neuesTeilergebnis, type Teilergebnis } from '../status.ts';
import type { Answers, Child, Range } from '../types.ts';

export type GrundsicherungVariante = 'grundsicherungsgeld' | 'alter';

/** Warum Grundsicherung unabhängig vom Einkommen ausscheidet. */
export type GrundsicherungAusschluss = 'vermoegen' | 'ausbildung';

export interface GrundsicherungRechnung {
  readonly variante: GrundsicherungVariante;
  readonly bedarf: number;
  /** Anrechenbares Einkommen inkl. Kindergeld und Unterhalt, ohne Wohngeld und KiZ. */
  readonly einkommen: Range;
  /** Einkommen ohne Erwerbsfreibeträge (für die Plausibilität beim Wohngeld). */
  readonly einkommenOhneFreibetrag: Range;
  /** Bedarf − Einkommen (positiv = Lücke). */
  readonly luecke: Range;
  /** Netto oder Heizkosten wurden geschätzt. */
  readonly geschaetzt: boolean;
}

export function variante(rs: RuleSet, a: Answers): GrundsicherungVariante {
  return a.erwachsene.some((e) => (e.alter ?? 0) >= rs.grundsicherung.regelaltersgrenze.wert) ? 'alter' : 'grundsicherungsgeld';
}

/** Kinder in der Bedarfsgemeinschaft: unter 25 (§ 7 Abs. 3 Nr. 4 SGB II). */
function bgKinder(rs: RuleSet, a: Answers): Child[] {
  return a.kinder.filter((k) => k.alter < rs.kinderzuschlag.altersgrenze.wert);
}

/** Bedarf und Einkommen nach SGB II / SGB XII (stark vereinfacht). */
export function berechneGrundsicherung(rs: RuleSet, a: Answers): GrundsicherungRechnung {
  const gs = rs.grundsicherung;
  const kinder = bgKinder(rs, a);
  const warm = warmmiete(rs, a);
  // Miete wird nach Köpfen auf alle im Haushalt verteilt; Kinder ab 25 tragen ihren Anteil selbst.
  const mietAnteil = warm.betrag / Math.max(1, personenImHaushalt(a));
  const bgPersonen = a.erwachsene.length + kinder.length;
  const kinderBedarf = kinder.reduce((s, k) => s + regelbedarfKind(gs, k.alter), 0);
  const bedarf = regelbedarfEltern(gs, a.erwachsene.length) + kinderBedarf + mehrbedarfAlleinerziehend(gs, a) + mietAnteil * bgPersonen;

  const mitKind = kinder.length > 0;
  let einkommen: Range = punkt(0);
  let ohneFb: Range = punkt(0);
  let geschaetzt = warm.annahmen.length > 0;
  for (const e of a.erwachsene) {
    const b = bereinigtesEinkommen(rs, e, mitKind);
    einkommen = addR(einkommen, b.betrag);
    ohneFb = addR(ohneFb, b.ohneFreibetrag);
    geschaetzt ||= b.geschaetzt;
  }
  // Kindeseinkommen: Unterhalt zählt nur bis zum eigenen Bedarf des Kindes;
  // Kindergeld, das das Kind nicht braucht, zählt bei den Eltern (§ 11 Abs. 1 SGB II).
  const kg = kindergeldKinder(kinder, rs.kinderzuschlag.altersgrenze.wert);
  const mitKindergeld = new Set([...kg.sicher, ...kg.unklar]);
  let kindEinkommen = 0;
  for (const k of kinder) {
    const g = mitKindergeld.has(k) ? gs.kindergeld.wert : 0;
    const u = num(k.unterhalt);
    const bedarfKind = regelbedarfKind(gs, k.alter) + mietAnteil;
    kindEinkommen += u >= bedarfKind ? bedarfKind + g : u + g;
  }
  einkommen = addR(einkommen, punkt(kindEinkommen));
  ohneFb = addR(ohneFb, punkt(kindEinkommen));
  return { variante: variante(rs, a), bedarf, einkommen, einkommenOhneFreibetrag: ohneFb, luecke: subR(punkt(bedarf), einkommen), geschaetzt };
}

/**
 * Vorläufige Bewertung der Grundsicherung. Ob sie wirklich in Frage kommt,
 * entscheidet erst die Wechselwirkungs-Prüfung (Vorrang von Wohngeld/KiZ).
 */
export function pruefeGrundsicherung(
  rs: RuleSet,
  a: Answers,
): { teil: Teilergebnis; rechnung?: GrundsicherungRechnung; ausschluss?: GrundsicherungAusschluss } {
  const t = neuesTeilergebnis('grundsicherung');
  t.quellen.push('regelbedarf_2026', 'sgb2_11b');
  if (a.erwachsene.length === 0) {
    t.gruende.push({ key: 'grund.angabenFehlen' });
    t.offeneFragen.push('haushalt');
    return { teil: t };
  }
  if (a.kaltmiete === undefined && (a.wohnform === undefined || a.wohnform === 'miete')) {
    t.gruende.push({ key: 'grund.angabenFehlen' });
    t.offeneFragen.push('kaltmiete');
    return { teil: t };
  }
  const r = berechneGrundsicherung(rs, a);
  t.variante = r.variante;
  t.quellen.push(r.variante === 'alter' ? 'sgb12_41' : 'grundsicherungsgeld');
  if (a.kinder.length > 0) t.quellen.push('kindergeld_2026');
  if (r.variante === 'alter') t.annahmen.push({ key: 'annahme.grundsicherungAlterVereinfacht' });
  if (a.erwachsene.some((e) => (e.alter ?? 0) === rs.grundsicherung.regelaltersgrenze.wert - 1)) {
    t.annahmen.push({ key: 'annahme.regelaltersgrenze' });
    t.quellen.push('sgb6_235');
  }
  if (a.erwachsene.some((e) => num(e.rente) > 0)) {
    t.annahmen.push({ key: 'annahme.renteKvPv', params: { prozent: rs.grundsicherung.renteKvPvProzent.wert } });
    t.quellen.push('sgb5_249a');
  }
  if (a.kinder.some((k) => k.alter >= rs.kinderzuschlag.altersgrenze.wert)) {
    t.annahmen.push({ key: 'annahme.kindUeber25' });
    t.quellen.push('sgb2_7');
  }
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
    return { teil: t, rechnung: r, ausschluss: 'vermoegen' };
  }
  // § 7 Abs. 5 SGB II: Studierende (förderfähige Ausbildung) sind grundsätzlich ausgeschlossen.
  if (r.variante === 'grundsicherungsgeld' && a.erwachsene.every((e) => e.ausbildung === 'studium')) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'gs.studium' });
    t.quellen.push('sgb2_7');
    return { teil: t, rechnung: r, ausschluss: 'ausbildung' };
  }
  if (a.vermoegenHoch === undefined) t.offeneFragen.push('vermoegen');
  if (r.luecke.max <= 0) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'gs.einkommenReicht' });
  } else {
    t.status = 'moeglich';
    t.betrag = { min: euro(Math.max(0, r.luecke.min)), max: euro(r.luecke.max) };
    t.gruende.push({ key: 'gs.luecke', params: { betragMin: euro(Math.max(0, r.luecke.min)), betragMax: euro(r.luecke.max) } });
  }
  return { teil: t, rechnung: r };
}
