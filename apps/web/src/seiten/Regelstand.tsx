import { For, Show } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { Karte } from '../components/Karte.tsx';
import { useApp } from '../components/kontext.ts';
import { datumFormat } from '../i18n/index.ts';
import './Regelstand.css';

/** Von wann die Regeln sind, wann geprüft, für welchen Tag gerechnet, welcher Ort. */
export function Regelstand() {
  const app = useApp();
  const r = () => app.ergebnis().regeln;
  const ort = () => app.ergebnis().ort;
  const d = (iso: string) => datumFormat(app.sprache(), iso);
  return (
    <Karte titelId="regelstand-titel" class="regelstand">
      <h2 id="regelstand-titel" class="regelstand__titel">
        <Icon name="papier" groesse="m" />
        {app.t('regeln.titel')}
      </h2>
      <ul class="regelstand__liste">
        <li class="regelstand__name">{r().titel}</li>
        <li>{app.t('regeln.gueltig', { ab: d(r().gueltigAb), bis: d(r().gueltigBis) })}</li>
        <li>{app.t('regeln.stand', { datum: d(r().stand) })}</li>
        <li>{app.t('regeln.stichtag', { datum: d(app.ergebnis().stichtag) })}</li>
        <li>
          {app.t('ort.label')}:{' '}
          {ort().name ? `${ort().name}${ort().land && ort().land !== ort().name ? ` (${ort().land})` : ''}` : app.t('ort.unbekannt')}
          <Show when={ort().mietstufe}>
            {(s) => <> · {app.t(ort().mietstufeHerkunft === 'manuell' ? 'ort.mietstufeManuell' : 'ort.mietstufe', { stufe: s() })}</>}
          </Show>
        </li>
      </ul>
      <Show when={r().hinweise.length > 0}>
        <ul class="regelstand__hinweise">
          <For each={r().hinweise}>{(h) => <li>{app.fmt(h)}</li>}</For>
        </ul>
      </Show>
    </Karte>
  );
}
