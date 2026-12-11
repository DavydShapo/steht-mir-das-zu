import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';
import './Gruppe.css';

/** Gruppiert Felder einer Person/eines Kindes; Legende nur, wenn es mehrere gibt. */
export function Gruppe(props: { readonly legende: string; readonly zeigen: boolean; readonly children: JSX.Element }) {
  return (
    <Show when={props.zeigen} fallback={<div class="stapel">{props.children}</div>}>
      <fieldset class="gruppe">
        <legend class="gruppe__legende">{props.legende}</legend>
        <div class="stapel">{props.children}</div>
      </fieldset>
    </Show>
  );
}
