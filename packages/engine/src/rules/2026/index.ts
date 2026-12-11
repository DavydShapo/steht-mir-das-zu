import type { RuleSet } from '../schema.ts';
import { orte2026 } from './orte.ts';
import { quellen2026, type QuelleId2026 } from './quellen.ts';

/** Kurzschreibweise: Wert mit Quelle. */
const p = <T>(wert: T, quelle: QuelleId2026) => ({ wert, quelle }) as const;

/**
 * Regelwerk für Stichtage im Jahr 2026.
 *
 * Pflege: Jeder Wert hat eine Quelle. Neue Werte für 2027 kommen in einen
 * eigenen Ordner `2027/` – dieses Regelwerk bleibt unverändert, damit alte
 * Ergebnisse nachvollziehbar bleiben.
 */
export const regeln2026: RuleSet = {
  id: '2026',
  titel: 'Regelstand 2026',
  gueltigAb: '2026-01-01',
  gueltigBis: '2026-12-31',
  hinweise: [
    { key: 'regeln.hinweis.grundsicherungsgeld' },
    { key: 'regeln.hinweis.wohngeld2027' },
  ],
  quellen: quellen2026,

  wohngeld: {
    hoechstbetraege: p(
      [
        { bisFuenf: [361, 437, 521, 608, 694], jeWeitere: 82 },
        { bisFuenf: [408, 493, 587, 686, 782], jeWeitere: 94 },
        { bisFuenf: [456, 551, 657, 766, 875], jeWeitere: 106 },
        { bisFuenf: [511, 619, 737, 858, 982], jeWeitere: 119 },
        { bisFuenf: [562, 680, 809, 946, 1080], jeWeitere: 129 },
        { bisFuenf: [615, 745, 887, 1035, 1183], jeWeitere: 149 },
        { bisFuenf: [677, 820, 975, 1139, 1302], jeWeitere: 163 },
      ],
      'wogg_anlage1',
    ),
    klimakomponente: p({ bisFuenf: [19.2, 24.8, 29.6, 34.4, 39.2], jeWeitere: 4.8 }, 'wogg_12'),
    heizkostenentlastung: p({ bisFuenf: [110.4, 142.6, 170.2, 197.8, 225.4], jeWeitere: 27.6 }, 'wogg_12'),
    koeffizienten: p(
      [
        { a: 4.0e-2, b: 4.797e-4, c: 4.08e-5 },
        { a: 3.0e-2, b: 3.571e-4, c: 3.04e-5 },
        { a: 2.0e-2, b: 2.917e-4, c: 2.45e-5 },
        { a: 1.0e-2, b: 2.163e-4, c: 1.76e-5 },
        { a: 0, b: 1.907e-4, c: 1.72e-5 },
        { a: -1.0e-2, b: 1.722e-4, c: 1.66e-5 },
        { a: -2.0e-2, b: 1.592e-4, c: 1.65e-5 },
        { a: -3.0e-2, b: 1.583e-4, c: 1.65e-5 },
        { a: -4.0e-2, b: 1.376e-4, c: 1.66e-5 },
        { a: -6.0e-2, b: 1.249e-4, c: 1.66e-5 },
        { a: -9.0e-2, b: 1.141e-4, c: 1.96e-5 },
        { a: -1.2e-1, b: 1.107e-4, c: 2.21e-5 },
      ],
      'wogg_19',
    ),
    mindestMiete: p([54, 67, 79, 92, 103, 103, 115, 128, 140, 152, 187, 298], 'wogg_anlage3'),
    mindestEinkommen: p([396, 679, 906, 1132, 1358, 1585, 1811, 2037, 2264, 2490, 2717, 2943], 'wogg_anlage3'),
    zuschlagAb13: p(65, 'wogg_19'),
    faktor: p(1.15, 'wogg_19'),
    bagatellgrenze: p(10, 'wogg_21'),
    werbungskostenErwerbJahr: p(1230, 'estg_9a'),
    werbungskostenRenteJahr: p(102, 'estg_9a'),
    pauschalabzugProzent: p(10, 'wogg_16'),
    minijobGrenze: p(603, 'minijob'),
    lohnsteuerfreiBis: p(1350, 'estg_32a'),
    freibetragAlleinerziehendJahr: p(1320, 'wogg_17'),
    freibetragSchwerbehindertJahr: p(1800, 'wogg_17'),
  },

  kinderzuschlag: {
    hoechstbetragJeKind: p(297, 'bkgg_6a'),
    mindesteinkommenPaar: p(900, 'bkgg_6a'),
    mindesteinkommenAllein: p(600, 'bkgg_6a'),
    minderungsquote: p(0.45, 'bkgg_6a'),
    wohnanteilAllein: p([77, 63, 53, 46, 40, 36, 33, 30, 27, 25], 'kiz_wohnanteil'),
    wohnanteilPaar: p([83, 71, 62, 55, 50, 45, 41, 38, 35, 33], 'kiz_wohnanteil'),
    erweiterterZugangGrenze: p(100, 'bkgg_6a'),
    altersgrenze: p(25, 'bkgg_6a'),
  },

  grundsicherung: {
    regelbedarfAllein: p(563, 'regelbedarf_2026'),
    regelbedarfPartner: p(506, 'regelbedarf_2026'),
    regelbedarf18bis24: p(451, 'regelbedarf_2026'),
    regelbedarf14bis17: p(471, 'regelbedarf_2026'),
    regelbedarf6bis13: p(390, 'regelbedarf_2026'),
    regelbedarf0bis5: p(357, 'regelbedarf_2026'),
    grundfreibetrag: p(100, 'sgb2_11b'),
    freibetragStufen: p(
      [
        { bis: 520, prozent: 20 },
        { bis: 1000, prozent: 30 },
        { bis: 1500, prozent: 10 },
      ],
      'sgb2_11b',
    ),
    freibetragObergrenzeOhneKind: p(1200, 'sgb2_11b'),
    freibetragObergrenzeMitKind: p(1500, 'sgb2_11b'),
    versicherungspauschale: p(30, 'sgb2_11b'),
    midijobGrenze: p(2000, 'minijob'),
    renteKvPvProzent: p(12, 'sgb5_249a'),
    kindergeld: p(259, 'kindergeld_2026'),
    regelaltersgrenze: p(67, 'sgb6_235'),
    mehrbedarfAE36: p(36, 'sgb2_21'),
    mehrbedarfAEjeKind: p(12, 'sgb2_21'),
    mehrbedarfAEmax: p(60, 'sgb2_21'),
  },

  bildungTeilhabe: {
    schulbedarfJahr: p(195, 'sgb2_28'),
    teilhabeMonat: p(15, 'sgb2_28'),
    altersgrenze: p(25, 'sgb2_28'),
    altersgrenzeTeilhabe: p(18, 'sgb2_28'),
  },

  orte: orte2026,
};
