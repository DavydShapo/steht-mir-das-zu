import type { BenefitId, Message, QuestionId, Range, Status } from './types.ts';

/** Stärke eines Status. „unklar“ steht außerhalb der Ordnung. */
const STAERKE: Record<Exclude<Status, 'unklar'>, number> = { eher_nicht: 0, moeglich: 1, wahrscheinlich: 2 };

export function staerke(s: Status): number {
  return s === 'unklar' ? -1 : STAERKE[s];
}

/** Begrenzt einen Status nach oben, z. B. auf „möglich“ bei Einschätzungen. */
export function deckeln(s: Status, max: Exclude<Status, 'unklar'>): Status {
  if (s === 'unklar') return s;
  return STAERKE[s] > STAERKE[max] ? max : s;
}

/** Der stärkere von zwei Status; „unklar“ verliert gegen alles Bekannte außer „eher nicht“. */
export function staerkster(a: Status, b: Status): Status {
  return staerke(a) >= staerke(b) ? a : b;
}

/** Zwischenergebnis einer einzelnen Leistung vor der Wechselwirkungs-Prüfung. */
export interface Teilergebnis {
  id: BenefitId;
  status: Status;
  betrag?: Range;
  gruende: Message[];
  annahmen: Message[];
  wechselwirkungen: Message[];
  einschaetzung: boolean;
  /** Quellen-ids. */
  quellen: string[];
  offeneFragen: QuestionId[];
  variante?: 'grundsicherungsgeld' | 'alter';
}

export function neuesTeilergebnis(id: BenefitId): Teilergebnis {
  return { id, status: 'unklar', gruende: [], annahmen: [], wechselwirkungen: [], einschaetzung: false, quellen: [], offeneFragen: [] };
}

/** Rundet Euro-Beträge für Texte. */
export const euro = (v: number): number => Math.round(v);
