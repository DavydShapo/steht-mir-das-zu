import { Show } from 'solid-js';
import { Icon } from './Icon.tsx';
import { ids, useApp } from './kontext.ts';
import './Feld.css';

type Art = 'betrag' | 'alter' | 'plz';

interface FeldProps {
  readonly id: string;
  readonly label: string;
  readonly hilfe?: string;
  readonly pflicht: boolean;
  readonly art: Art;
  readonly wert: string;
  readonly onWert: (wert: string) => void;
}

/** Beschriftung mit Pflicht-/Freiwillig-Markierung – für Felder und Gruppen. */
export function Markierung(props: { readonly pflicht: boolean }) {
  const app = useApp();
  return <span class="markierung">({props.pflicht ? app.t('feld.pflicht') : app.t('feld.optional')})</span>;
}

/** Fehlertext unter einem Feld (oder nichts). */
export function FeldFehler(props: { readonly id: string; readonly text: string | undefined }) {
  return (
    <Show when={props.text}>
      {(text) => (
        <p class="feld__fehler" id={props.id}>
          <Icon name="warnung" />
          <span>{text()}</span>
        </p>
      )}
    </Show>
  );
}

/** Text-/Zahlfeld mit Label, Hilfe, Einheit und Fehler (WCAG: describedby + invalid). */
export function Feld(props: FeldProps) {
  const app = useApp();
  const fehler = () => app.fehlerText(props.id);
  const einheit = () => (props.art === 'betrag' ? app.t('feld.euroZeichen') : props.art === 'alter' ? app.t('feld.jahre') : undefined);
  return (
    <div class={['feld', `feld--${props.art}`, { 'feld--fehler': fehler() !== undefined }]}>
      <label class="feld__label" for={props.id}>
        {props.label} <Markierung pflicht={props.pflicht} />
      </label>
      <Show when={props.hilfe}>
        <p class="feld__hilfe" id={`${props.id}-hilfe`}>
          {props.hilfe}
        </p>
      </Show>
      <Show when={props.art === 'betrag'}>
        <p class="visuell-versteckt" id={`${props.id}-einheit`}>
          {app.t('feld.euro')}
        </p>
      </Show>
      <FeldFehler id={`${props.id}-fehler`} text={fehler()} />
      <div class="feld__rahmen">
        <input
          id={props.id}
          class="feld__eingabe"
          type="text"
          inputmode={props.art === 'betrag' ? 'decimal' : 'numeric'}
          autocomplete={props.art === 'plz' ? 'postal-code' : 'off'}
          maxlength={props.art === 'plz' ? 5 : props.art === 'alter' ? 3 : 12}
          spellcheck={false}
          required={props.pflicht}
          aria-invalid={fehler() !== undefined ? "true" : undefined}
          aria-describedby={ids(
            fehler() !== undefined && `${props.id}-fehler`,
            props.hilfe !== undefined && `${props.id}-hilfe`,
            props.art === 'betrag' && `${props.id}-einheit`,
          )}
          value={props.wert}
          onInput={(e) => props.onWert(e.currentTarget.value)}
        />
        <Show when={einheit()}>
          <span class="feld__einheit" aria-hidden="true">
            {einheit()}
          </span>
        </Show>
      </div>
    </div>
  );
}
