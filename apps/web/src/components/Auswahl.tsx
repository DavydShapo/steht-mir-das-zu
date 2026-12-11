import { For, Show } from 'solid-js';
import { FeldFehler, Markierung } from './Feld.tsx';
import { ids, useApp } from './kontext.ts';
import './Auswahl.css';

export interface Option<T extends string> {
  readonly wert: T;
  readonly label: string;
  readonly hilfe?: string;
}

interface AuswahlProps<T extends string> {
  /** id der Gruppe; Fehler verweisen darauf. */
  readonly id: string;
  readonly legende: string;
  /** Legende nur für Screenreader (wenn die Seitenüberschrift schon fragt). */
  readonly legendeVersteckt?: boolean;
  readonly hilfe?: string;
  readonly pflicht: boolean;
  readonly optionen: readonly Option<T>[];
  readonly wert: T | '';
  /** Bei freiwilligen Fragen kann mit „Keine Angabe“ (`''`) wieder geleert werden. */
  readonly onWahl: (wert: T | '') => void;
  /** Optionen nebeneinander (kurze Antworten wie Ja/Nein). */
  readonly kompakt?: boolean;
}

/** Radiogruppe mit großen Klickflächen. Pfeiltasten wechseln (nativ). */
export function Auswahl<T extends string>(props: AuswahlProps<T>) {
  const app = useApp();
  const fehler = () => app.fehlerText(props.id);
  // Freiwillige Fragen bekommen „Keine Angabe“, damit eine Antwort zurückgenommen werden kann.
  const optionen = (): readonly Option<T | ''>[] =>
    props.pflicht ? props.optionen : [...props.optionen, { wert: '' as const, label: app.t('auswahl.keineAngabe') }];
  return (
    <fieldset
      class={['auswahl', { 'auswahl--kompakt': props.kompakt === true, 'auswahl--fehler': fehler() !== undefined }]}
      id={props.id}
      role="radiogroup"
      aria-required={props.pflicht ? "true" : undefined}
      aria-invalid={fehler() !== undefined ? "true" : undefined}
      aria-describedby={ids(fehler() !== undefined && `${props.id}-fehler`, props.hilfe !== undefined && `${props.id}-hilfe`)}
    >
      <legend class={['auswahl__legende', { 'visuell-versteckt': props.legendeVersteckt === true }]}>
        {props.legende} <Markierung pflicht={props.pflicht} />
      </legend>
      <Show when={props.hilfe}>
        <p class="feld__hilfe" id={`${props.id}-hilfe`}>
          {props.hilfe}
        </p>
      </Show>
      <FeldFehler id={`${props.id}-fehler`} text={fehler()} />
      <div class="auswahl__optionen">
        <For each={optionen()}>
          {(o) => (
            <label class="wahl">
              <input
                class="wahl__eingabe"
                type="radio"
                name={props.id}
                value={o.wert}
                checked={props.wert === o.wert}
                onChange={() => props.onWahl(o.wert)}
              />
              <span class="wahl__text">
                <span class="wahl__titel">{o.label}</span>
                <Show when={o.hilfe}>
                  <span class="wahl__hilfe">{o.hilfe}</span>
                </Show>
              </span>
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
}
