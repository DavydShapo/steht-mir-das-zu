import { Icon } from './Icon.tsx';
import { Markierung } from './Feld.tsx';
import './Zaehler.css';

interface ZaehlerProps {
  readonly id: string;
  readonly label: string;
  readonly wert: number;
  readonly min: number;
  readonly max: number;
  readonly weniger: string;
  readonly mehr: string;
  readonly onWert: (n: number) => void;
}

/** Zahl mit −/+ Knöpfen; das Feld selbst ist auch direkt eingebbar. */
export function Zaehler(props: ZaehlerProps) {
  return (
    <div class="zaehler">
      <label class="feld__label" for={props.id}>
        {props.label} <Markierung pflicht={false} />
      </label>
      <div class="zaehler__zeile">
        <button
          type="button"
          class="zaehler__knopf"
          aria-label={props.weniger}
          aria-controls={props.id}
          disabled={props.wert <= props.min}
          onClick={() => props.onWert(props.wert - 1)}
        >
          <Icon name="minus" groesse="m" />
        </button>
        <input
          id={props.id}
          class="zaehler__eingabe"
          type="text"
          inputmode="numeric"
          maxlength={2}
          autocomplete="off"
          value={String(props.wert)}
          onInput={(e) => {
            const ziffern = e.currentTarget.value.replace(/\D/g, '');
            if (ziffern === '') return;
            const n = Math.max(props.min, Math.min(props.max, Number(ziffern)));
            e.currentTarget.value = String(n);
            props.onWert(n);
          }}
          onBlur={(e) => (e.currentTarget.value = String(props.wert))}
        />
        <button
          type="button"
          class="zaehler__knopf"
          aria-label={props.mehr}
          aria-controls={props.id}
          disabled={props.wert >= props.max}
          onClick={() => props.onWert(props.wert + 1)}
        >
          <Icon name="plus" groesse="m" />
        </button>
      </div>
      <p class="visuell-versteckt" aria-live="polite">
        {`${props.label}: ${props.wert}`}
      </p>
    </div>
  );
}
