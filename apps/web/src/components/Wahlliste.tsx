import { For } from 'solid-js';
import { Icon, type IconName } from './Icon.tsx';
import './Wahlliste.css';

interface WahllisteProps<T extends string> {
  readonly id: string;
  readonly label: string;
  readonly icon: IconName;
  readonly wert: T;
  readonly optionen: readonly { readonly wert: T; readonly label: string; readonly lang?: string }[];
  readonly onWahl: (wert: T) => void;
}

/** Kompakte Auswahlliste (z. B. Sprache, Darstellung) mit sichtbarem Label-Icon. */
export function Wahlliste<T extends string>(props: WahllisteProps<T>) {
  return (
    <div class="wahlliste">
      <label class="wahlliste__label" for={props.id}>
        <Icon name={props.icon} />
        <span>{props.label}</span>
      </label>
      <select
        id={props.id}
        class="wahlliste__select"
        value={props.wert}
        onChange={(e) => props.onWahl(e.currentTarget.value as T)}
      >
        <For each={props.optionen}>
          {(o) => (
            <option value={o.wert} lang={o.lang} selected={o.wert === props.wert}>
              {o.label}
            </option>
          )}
        </For>
      </select>
    </div>
  );
}
