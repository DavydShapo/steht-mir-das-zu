import type { JSX } from '@solidjs/web';
import './Karte.css';

interface KarteProps {
  readonly children: JSX.Element;
  /** Überschrift-id für `aria-labelledby` (macht die Karte zur benannten Region). */
  readonly titelId?: string;
  readonly status?: string;
  readonly class?: string;
}

/** Fläche mit Rand und Schatten – Grundbaustein für Inhalte. */
export function Karte(props: KarteProps) {
  return (
    <section class={['karte', props.class, { 'karte--status': props.status !== undefined }]} data-status={props.status} aria-labelledby={props.titelId}>
      {props.children}
    </section>
  );
}
