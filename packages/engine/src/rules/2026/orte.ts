import type { OrtsEbene } from '../schema.ts';

const ms = (wert: number) => ({ mietstufe: { wert, quelle: 'wogv_anlage' } }) as const;

/**
 * Orts-Baum Bund → Land → Kommune.
 *
 * Mietenstufen: Anlage zur Wohngeldverordnung (Stand 2025).
 * PLZ-Bereiche sind eine Näherung für die Kernstadt. Die App zeigt den
 * erkannten Ort immer zur Bestätigung an; Grenzfälle (Umland mit gleicher
 * PLZ) muss der Nutzer korrigieren können.
 *
 * Für den Prototyp sind die 20 größten Städte erfasst. Für alle anderen Orte
 * rechnet die Engine mit allen Mietenstufen und kennzeichnet das Ergebnis als
 * Einschätzung.
 */
export const orte2026: readonly OrtsEbene[] = [
  { id: 'BE', level: 'land', name: 'Berlin', parent: 'bund', werte: {} },
  { id: 'HH', level: 'land', name: 'Hamburg', parent: 'bund', werte: {} },
  { id: 'HB', level: 'land', name: 'Bremen', parent: 'bund', werte: {} },
  { id: 'BY', level: 'land', name: 'Bayern', parent: 'bund', werte: {} },
  { id: 'BW', level: 'land', name: 'Baden-Württemberg', parent: 'bund', werte: {} },
  { id: 'HE', level: 'land', name: 'Hessen', parent: 'bund', werte: {} },
  { id: 'NW', level: 'land', name: 'Nordrhein-Westfalen', parent: 'bund', werte: {} },
  { id: 'NI', level: 'land', name: 'Niedersachsen', parent: 'bund', werte: {} },
  { id: 'SN', level: 'land', name: 'Sachsen', parent: 'bund', werte: {} },

  { id: 'berlin', level: 'kommune', name: 'Berlin', parent: 'BE', plz: [['10115', '13629'], ['14050', '14199']], werte: ms(4) },
  { id: 'hamburg', level: 'kommune', name: 'Hamburg', parent: 'HH', plz: [['20095', '21149'], ['22041', '22769']], werte: ms(6) },
  { id: 'muenchen', level: 'kommune', name: 'München', parent: 'BY', plz: [['80331', '81929']], werte: ms(7) },
  { id: 'koeln', level: 'kommune', name: 'Köln', parent: 'NW', plz: [['50667', '51149']], werte: ms(6) },
  { id: 'frankfurt', level: 'kommune', name: 'Frankfurt am Main', parent: 'HE', plz: [['60306', '60599'], ['65929', '65936']], werte: ms(6) },
  { id: 'stuttgart', level: 'kommune', name: 'Stuttgart', parent: 'BW', plz: [['70173', '70629']], werte: ms(6) },
  { id: 'duesseldorf', level: 'kommune', name: 'Düsseldorf', parent: 'NW', plz: [['40210', '40629']], werte: ms(6) },
  { id: 'leipzig', level: 'kommune', name: 'Leipzig', parent: 'SN', plz: [['04103', '04357']], werte: ms(2) },
  { id: 'dortmund', level: 'kommune', name: 'Dortmund', parent: 'NW', plz: [['44135', '44388']], werte: ms(3) },
  { id: 'essen', level: 'kommune', name: 'Essen', parent: 'NW', plz: [['45127', '45359']], werte: ms(3) },
  { id: 'bremen', level: 'kommune', name: 'Bremen', parent: 'HB', plz: [['28195', '28779']], werte: ms(4) },
  { id: 'dresden', level: 'kommune', name: 'Dresden', parent: 'SN', plz: [['01067', '01328']], werte: ms(3) },
  { id: 'hannover', level: 'kommune', name: 'Hannover', parent: 'NI', plz: [['30159', '30669']], werte: ms(5) },
  { id: 'nuernberg', level: 'kommune', name: 'Nürnberg', parent: 'BY', plz: [['90402', '90491']], werte: ms(5) },
  { id: 'duisburg', level: 'kommune', name: 'Duisburg', parent: 'NW', plz: [['47051', '47279']], werte: ms(3) },
  { id: 'bochum', level: 'kommune', name: 'Bochum', parent: 'NW', plz: [['44787', '44894']], werte: ms(3) },
  { id: 'wuppertal', level: 'kommune', name: 'Wuppertal', parent: 'NW', plz: [['42103', '42399']], werte: ms(3) },
  { id: 'bielefeld', level: 'kommune', name: 'Bielefeld', parent: 'NW', plz: [['33602', '33739']], werte: ms(3) },
  { id: 'bonn', level: 'kommune', name: 'Bonn', parent: 'NW', plz: [['53111', '53229']], werte: ms(5) },
  { id: 'muenster', level: 'kommune', name: 'Münster', parent: 'NW', plz: [['48143', '48167']], werte: ms(4) },
];
