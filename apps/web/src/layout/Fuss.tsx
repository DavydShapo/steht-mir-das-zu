import { createSignal, Show } from 'solid-js';
import { Button } from '../components/Button.tsx';
import { Icon } from '../components/Icon.tsx';
import { useApp } from '../components/kontext.ts';
import './Fuss.css';

/** Speicher-Einstellung: nur mit Häkchen wird lokal gespeichert. */
export function Speicher() {
  const app = useApp();
  const [meldung, setMeldung] = createSignal('');
  return (
    <section class="speicher" aria-labelledby="speicher-titel">
      <h2 class="speicher__titel" id="speicher-titel">
        <Icon name="schloss" groesse="m" />
        {app.t('speicher.titel')}
      </h2>
      <p class="klein">{app.t('footer.privat')}</p>
      <div class="speicher__wahl">
        <input
          id="merken"
          type="checkbox"
          class="speicher__checkbox"
          checked={app.merken()}
          aria-describedby="merken-hilfe"
          onChange={(e) => {
            setMeldung('');
            app.aktionen.setMerken(e.currentTarget.checked);
          }}
        />
        <label for="merken" class="speicher__label">
          {app.t('speicher.merken')}
        </label>
      </div>
      <p class="klein leise" id="merken-hilfe">
        {app.t('speicher.merkenHilfe')}
      </p>
      <Show when={app.merken()}>
        <div class="zeile">
          <p class="klein">{app.t('speicher.aktiv')}</p>
          <Button
            variante="gefahr"
            icon="muell"
            onClick={() => {
              app.aktionen.loeschen();
              setMeldung(app.t('speicher.geloescht'));
            }}
          >
            {app.t('speicher.loeschen')}
          </Button>
        </div>
      </Show>
      <p class="klein" role="status">
        {meldung()}
      </p>
    </section>
  );
}

/** Seitenfuß: Datenschutz, Speicher, Hinweis auf Beratung, Lizenz. */
export function Fuss() {
  const app = useApp();
  return (
    <footer class="fuss">
      <div class="fuss__innen">
        <Speicher />
        <div class="fuss__info stapel stapel--klein">
          <p class="klein leise">{app.t('footer.beratung')}</p>
          <p class="klein leise">{app.t('footer.lizenz')}</p>
        </div>
      </div>
    </footer>
  );
}
