import './Icon.css';

/** Eigene, schlichte Linien-Icons (keine externe Bibliothek, kein Netzwerk). */
const PFADE = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  pruefen: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.5l3 3 5-6',
  vielleicht: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7.5 13c1.5-2 3-2 4.5 0s3 2 4.5 0',
  nein: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12h8',
  frage: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
  warnung: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  pfeilVor: 'M5 12h14M13 6l6 6-6 6',
  pfeilZurueck: 'M19 12H5M11 6l-6 6 6 6',
  extern: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  drucken: 'M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  kopieren: 'M9 9h10v11H9zM5 15V4h10',
  schloss: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  uhr: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  herz: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  sonne: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  mond: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  system: 'M4 5h16v11H4zM9 20h6M12 16v4',
  globus: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z',
  papier: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  muell: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  stift: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  neu: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  haus: 'M4 11l8-7 8 7M6 9.5V20h12V9.5',
  quelle: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h6',
} as const;

export type IconName = keyof typeof PFADE;

interface IconProps {
  readonly name: IconName;
  readonly groesse?: 's' | 'm' | 'l';
  /** Spiegeln in RTL (für Pfeile). */
  readonly richtung?: boolean;
}

/** Dekoratives Icon – immer `aria-hidden`; Bedeutung steht im Text daneben. */
export function Icon(props: IconProps) {
  return (
    <svg
      class={['icon', `icon--${props.groesse ?? 's'}`, { 'icon--richtung': props.richtung === true }]}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d={PFADE[props.name]} />
    </svg>
  );
}
