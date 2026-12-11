/**
 * Öffentliche Typen der Engine.
 *
 * Grundsatz: Die Engine sagt nie „sicher“. Jede Aussage ist eine Einschätzung
 * auf Basis der Angaben und muss von der zuständigen Stelle geprüft werden.
 */

/** Ampel-Status einer Leistung. Bewusst ohne „sicher“. */
export type Status = 'wahrscheinlich' | 'moeglich' | 'eher_nicht' | 'unklar';

export const BENEFIT_IDS = ['wohngeld', 'kinderzuschlag', 'bildung_teilhabe', 'grundsicherung'] as const;
export type BenefitId = (typeof BENEFIT_IDS)[number];

/** Ebene im Regel-Baum: Bund → Land → Kommune (spezifischer überschreibt allgemeiner). */
export type RuleLevel = 'bund' | 'land' | 'kommune';

/** ISO-Datum `YYYY-MM-DD`. */
export type IsoDate = string;

/** Quelle einer Regel. Jede Regel hat mindestens eine. */
export interface Source {
  readonly id: string;
  /** Kurzbezeichnung, z. B. „§ 19 WoGG“. */
  readonly title: string;
  readonly url: string;
  readonly level: RuleLevel;
  /** Ab wann der Wert rechtlich gilt. */
  readonly gueltigAb: IsoDate;
  /** Wann wir den Wert zuletzt gegen die Quelle geprüft haben. */
  readonly geprueftAm: IsoDate;
}

/**
 * Übersetzbarer Text. Die Engine liefert nur Schlüssel + Parameter;
 * die Texte liegen in `messages/<sprache>.ts`.
 */
export interface Message {
  readonly key: string;
  readonly params?: Readonly<Record<string, string | number>>;
}

// ---------------------------------------------------------------------------
// Eingaben
// ---------------------------------------------------------------------------

export type Ausbildung = 'keine' | 'schule' | 'ausbildung' | 'studium';

export interface Adult {
  readonly alter?: number;
  /** Bruttolohn aus Arbeit pro Monat (inkl. Minijob). */
  readonly erwerbBrutto?: number;
  /** Nettolohn aus Arbeit pro Monat. Fehlt er, wird geschätzt. */
  readonly erwerbNetto?: number;
  /** Rente brutto pro Monat. */
  readonly rente?: number;
  /** Arbeitslosengeld (ALG I), Krankengeld, Elterngeld o. ä. pro Monat. */
  readonly lohnersatz?: number;
  /** Sonstiges Einkommen pro Monat (z. B. Unterhalt für die erwachsene Person). */
  readonly sonstiges?: number;
  readonly ausbildung?: Ausbildung;
  /** Grad der Behinderung 100 oder Pflegegrad mit häuslicher Pflege (Vertiefung). */
  readonly schwerbehindert?: boolean;
}

export type Betreuung = 'kita' | 'schule' | 'ausbildung' | 'keine';

export interface Child {
  readonly alter: number;
  /** Unterhalt oder Unterhaltsvorschuss pro Monat. */
  readonly unterhalt?: number;
  readonly betreuung?: Betreuung;
}

export type Wohnform = 'miete' | 'eigentum' | 'sonstiges';
export type JaNein = 'ja' | 'nein';

export interface Answers {
  readonly plz?: string;
  /** Bestätigte Gemeinde (id aus `locations`). `'unbekannt'` = Nutzer kennt sie nicht / nicht in Daten. */
  readonly gemeindeId?: string;
  /** Mietenstufe, falls der Nutzer sie kennt (überschreibt Ortsdaten). */
  readonly mietstufeManuell?: number;
  readonly erwachsene: readonly Adult[];
  readonly kinder: readonly Child[];
  readonly wohnform?: Wohnform;
  /** Miete inkl. kalter Nebenkosten, ohne Heizung (Bruttokaltmiete), pro Monat. */
  readonly kaltmiete?: number;
  /** Heizkosten pro Monat. Fehlen sie, wird geschätzt. */
  readonly heizkosten?: number;
  /** Bezieht der Haushalt schon Grundsicherung (Bürgergeld/Grundsicherungsgeld/Sozialhilfe)? */
  readonly bezugGrundsicherung?: JaNein;
  /** Vermögen über den Schonbeträgen (Vertiefung). */
  readonly vermoegenHoch?: JaNein;
}

// ---------------------------------------------------------------------------
// Ergebnis
// ---------------------------------------------------------------------------

export interface Range {
  readonly min: number;
  readonly max: number;
}

export interface BenefitResult {
  readonly id: BenefitId;
  readonly status: Status;
  /** Geschätzter Betrag pro Monat (Spanne). Fehlt, wenn nicht sinnvoll schätzbar. */
  readonly betragMonat?: Range;
  /** Begründung, warum der Status so ist – in Reihenfolge. */
  readonly gruende: readonly Message[];
  /** Annahmen, die wir treffen mussten. */
  readonly annahmen: readonly Message[];
  /** Hinweise aus der Wechselwirkungs-Prüfung. */
  readonly wechselwirkungen: readonly Message[];
  /**
   * `true`, wenn das Ergebnis auf einer Einschätzung mit Auslegungsspielraum
   * beruht (Best Guess). Dann ist der Status höchstens „möglich“.
   */
  readonly einschaetzung: boolean;
  readonly quellen: readonly Source[];
  /** Vertiefungsfragen, die das Ergebnis genauer machen würden. */
  readonly offeneFragen: readonly QuestionId[];
  /** Nur Grundsicherung: Grundsicherungsgeld (Jobcenter) oder Grundsicherung im Alter (Sozialamt). */
  readonly variante?: 'grundsicherungsgeld' | 'alter';
}

export interface RuleSetInfo {
  readonly id: string;
  readonly titel: string;
  readonly gueltigAb: IsoDate;
  readonly gueltigBis: IsoDate;
  /** Wann die Regeldaten zuletzt geprüft wurden (jüngstes `geprueftAm`). */
  readonly stand: IsoDate;
  readonly hinweise: readonly Message[];
}

export interface LocationInfo {
  readonly gemeindeId?: string;
  readonly name?: string;
  readonly land?: string;
  readonly mietstufe?: number;
  /** Woher die Mietenstufe kommt. */
  readonly mietstufeHerkunft: 'ortsdaten' | 'manuell' | 'unbekannt';
}

export interface CheckResult {
  readonly stichtag: IsoDate;
  readonly regeln: RuleSetInfo;
  readonly ort: LocationInfo;
  readonly leistungen: readonly BenefitResult[];
}

// ---------------------------------------------------------------------------
// Fragen
// ---------------------------------------------------------------------------

export type QuestionId =
  | 'plz'
  | 'haushalt'
  | 'kinder'
  | 'alter'
  | 'wohnform'
  | 'kaltmiete'
  | 'einkommen'
  | 'bezug'
  | 'ausbildung'
  | 'heizkosten'
  | 'netto'
  | 'unterhalt'
  | 'betreuung'
  | 'schwerbehinderung'
  | 'vermoegen'
  | 'mietstufe';
