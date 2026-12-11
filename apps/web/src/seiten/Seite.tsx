import type { JSX } from '@solidjs/web';
import './Seite.css';

export const SEITEN_TITEL_ID = 'seiten-titel';

/** Seitenüberschrift: bekommt bei Schrittwechsel den Fokus (tabindex -1). */
export function SeitenTitel(props: { readonly children: JSX.Element; readonly vorspann?: string }) {
  return (
    <div class="seitentitel">
      {props.vorspann && <p class="seitentitel__vorspann">{props.vorspann}</p>}
      <h1 id={SEITEN_TITEL_ID} tabindex="-1">
        {props.children}
      </h1>
    </div>
  );
}
