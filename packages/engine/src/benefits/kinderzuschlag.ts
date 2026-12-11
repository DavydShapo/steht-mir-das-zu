import {
  addR,
  bereinigtesEinkommen,
  bruttoEinkommenEltern,
  istAlleinerziehend,
  kindergeldKinder,
  mapR,
  mehrbedarfAlleinerziehend,
  num,
  punkt,
  regelbedarfEltern,
  warmmiete,
} from '../household.ts';
import type { RuleSet } from '../rules/schema.ts';
import { euro, neuesTeilergebnis, type Teilergebnis } from '../status.ts';
import type { Answers, Range } from '../types.ts';

export interface KizRechnung {
  readonly kinder: number;
  readonly elternbedarf: number;
  readonly elterneinkommen: Range;
  /** Summe der Höchstbeträge nach Abzug des Kindeseinkommens. */
  readonly kinderanteil: number;
  readonly kiz: Range;
  /** Summe der Erwerbsfreibeträge der Eltern (für den erweiterten Zugang). */
  readonly freibetraege: number;
  readonly nettoGeschaetzt: boolean;
}

/** Rechnet den Kinderzuschlag nach § 6a BKGG (vereinfacht). */
export function berechneKiz(rs: RuleSet, a: Answers): KizRechnung {
  const kiz = rs.kinderzuschlag;
  const gs = rs.grundsicherung;
  const { sicher, unklar } = kindergeldKinder(a.kinder, kiz.altersgrenze.wert);
  const kinder = [...sicher, ...unklar];
  const n = kinder.length;

  const allein = a.erwachsene.length === 1;
  const anteile = allein ? kiz.wohnanteilAllein.wert : kiz.wohnanteilPaar.wert;
  const anteil = (anteile[Math.min(Math.max(n, 1), anteile.length) - 1] ?? 0) / 100;
  const elternbedarf =
    regelbedarfEltern(gs, a.erwachsene.length) + mehrbedarfAlleinerziehend(gs, a) + warmmiete(rs, a).betrag * anteil;

  let einkommen: Range = punkt(0);
  let uebrig = 0;
  let freibetraege = 0;
  let nettoGeschaetzt = false;
  for (const e of a.erwachsene) {
    const b = bereinigtesEinkommen(rs, e, n > 0);
    einkommen = addR(einkommen, b.betrag);
    uebrig += b.uebrig;
    freibetraege += b.freibetrag;
    nettoGeschaetzt ||= b.geschaetzt;
  }

  const kinderanteil = kinder.reduce(
    (s, k) => s + Math.max(0, kiz.hoechstbetragJeKind.wert - kiz.minderungsquote.wert * num(k.unterhalt)),
    0,
  );
  // § 6a Abs. 6 BKGG: Erwerbseinkommen mindert zu 45 %, anderes Einkommen voll.
  // Der Überschuss gilt als aus Erwerb, soweit das andere Einkommen den Bedarf nicht schon allein übersteigt.
  const uebrigUeber = Math.max(0, uebrig - elternbedarf);
  const minderung = mapR(einkommen, (e) => {
    const ueberschuss = Math.max(0, e - elternbedarf);
    const voll = Math.min(uebrigUeber, ueberschuss);
    return voll + kiz.minderungsquote.wert * (ueberschuss - voll);
  });
  // Höheres Einkommen → kleinerer KiZ: min/max vertauscht.
  const betrag: Range = {
    min: Math.max(0, Math.round(kinderanteil - minderung.max)),
    max: Math.max(0, Math.round(kinderanteil - minderung.min)),
  };
  return { kinder: n, elternbedarf, elterneinkommen: einkommen, kinderanteil, kiz: betrag, freibetraege, nettoGeschaetzt };
}

/** Bewertet den Kinderzuschlag für sich (Bedarfsdeckung folgt in den Wechselwirkungen). */
export function pruefeKinderzuschlag(rs: RuleSet, a: Answers): { teil: Teilergebnis; rechnung?: KizRechnung } {
  const t = neuesTeilergebnis('kinderzuschlag');
  const kiz = rs.kinderzuschlag;
  t.quellen.push('bkgg_6a');

  const { sicher, unklar } = kindergeldKinder(a.kinder, kiz.altersgrenze.wert);
  if (sicher.length + unklar.length === 0) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: a.kinder.length === 0 ? 'kiz.keineKinder' : 'kiz.keineKindergeldKinder' });
    return { teil: t };
  }
  if (unklar.length > 0) {
    t.annahmen.push({ key: 'annahme.kindergeldVolljaehrig' });
    t.offeneFragen.push('betreuung');
    t.einschaetzung = true;
  }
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

  const brutto = bruttoEinkommenEltern(a);
  const mindest = istAlleinerziehend(a) || a.erwachsene.length === 1 ? kiz.mindesteinkommenAllein.wert : kiz.mindesteinkommenPaar.wert;
  if (brutto < mindest) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'kiz.mindesteinkommen', params: { mindest, brutto: euro(brutto) } });
    return { teil: t };
  }
  if (a.vermoegenHoch === 'ja') {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'grund.vermoegen' });
    return { teil: t };
  }

  const r = berechneKiz(rs, a);
  const heiz = warmmiete(rs, a).annahmen;
  t.annahmen.push(...heiz);
  if (heiz.length > 0) {
    t.offeneFragen.push('heizkosten');
    t.einschaetzung = true;
  }
  if (r.nettoGeschaetzt) {
    t.annahmen.push({ key: 'annahme.nettoGeschaetzt' });
    t.offeneFragen.push('netto');
    t.einschaetzung = true;
  }
  t.gruende.push({ key: 'kiz.rechnung', params: { bedarf: euro(r.elternbedarf), einkommen: euro((r.elterneinkommen.min + r.elterneinkommen.max) / 2) } });

  if (r.kiz.max <= 0) {
    t.status = 'eher_nicht';
    t.gruende.push({ key: 'kiz.einkommenZuHoch' });
    return { teil: t, rechnung: r };
  }
  t.betrag = r.kiz;
  t.status = r.kiz.min >= 30 ? 'wahrscheinlich' : 'moeglich';
  t.gruende.push({ key: 'kiz.anspruch', params: { betragMin: r.kiz.min, betragMax: r.kiz.max, kinder: r.kinder } });
  if (a.vermoegenHoch === undefined) t.offeneFragen.push('vermoegen');
  if (!a.kinder.some((k) => k.unterhalt !== undefined)) t.offeneFragen.push('unterhalt');
  return { teil: t, rechnung: r };
}
