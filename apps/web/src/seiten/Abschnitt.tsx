import { For, Show } from 'solid-js';
import type { Message } from '@smdz/engine';
import { useApp } from '../components/kontext.ts';

/** Liste von Engine-Texten mit Zwischenüberschrift; leer → nichts. */
export function TextListe(props: { readonly titel: string; readonly texte: readonly Message[] }) {
  const app = useApp();
  return (
    <Show when={props.texte.length > 0}>
      <div class="abschnitt">
        <h4 class="abschnitt__titel">{props.titel}</h4>
        <ul class="abschnitt__liste">
          <For each={props.texte}>{(m) => <li>{app.fmt(m)}</li>}</For>
        </ul>
      </div>
    </Show>
  );
}
