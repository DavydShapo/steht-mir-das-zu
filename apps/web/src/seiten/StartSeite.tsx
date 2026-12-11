import { For, Show } from 'solid-js';
import { BENEFIT_IDS, text } from '@smdz/engine';
import { Button } from '../components/Button.tsx';
import { Icon, type IconName } from '../components/Icon.tsx';
import { Hinweis } from '../components/Hinweis.tsx';
import { useApp } from '../components/kontext.ts';
import { datumFormat, type UiKey } from '../i18n/index.ts';
import { leistungsNameLokal } from '../logik/anzeige.ts';
import { SeitenTitel } from './Seite.tsx';
import './StartSeite.css';

const PUNKTE: readonly { icon: IconName; key: UiKey }[] = [
  { icon: 'uhr', key: 'start.punkt.dauer' },
  { icon: 'schloss', key: 'start.punkt.privat' },
  { icon: 'herz', key: 'start.punkt.kostenlos' },
];

export function StartSeite() {
  const app = useApp();
  const datum = () => (app.gespeichertAm() ? datumFormat(app.sprache(), app.gespeichertAm().slice(0, 10)) : '');
  return (
    <div class="seite start">
      <div class="start__held">
        <SeitenTitel>{app.t('start.titel')}</SeitenTitel>
        <p class="start__text">{app.t('start.text')}</p>
        <ul class="start__punkte">
          <For each={PUNKTE}>
            {(p) => (
              <li>
                <span class="start__punkt-icon">
                  <Icon name={p.icon} groesse="m" />
                </span>
                {app.t(p.key)}
              </li>
            )}
          </For>
        </ul>
        <Show when={app.fortsetzbar && app.merken()}>
          <Hinweis art="privat">
            <p>{app.t('start.gespeichert', { datum: datum() })}</p>
            <div class="zeile">
              <Button variante="sekundaer" icon="pfeilVor" onClick={() => app.aktionen.fortsetzen()}>
                {app.t('start.fortsetzen')}
              </Button>
            </div>
          </Hinweis>
        </Show>
        <div class="zeile">
          <Button variante="primaer" gross iconHinten="pfeilVor" onClick={() => app.aktionen.starten()}>
            {app.t('start.los')}
          </Button>
        </div>
        <p class="klein leise">{app.t('start.hinweis')}</p>
      </div>
      <section class="start__leistungen" aria-labelledby="start-leistungen">
        <h2 id="start-leistungen">{app.t('start.leistungen')}</h2>
        <ul class="start__liste">
          <For each={BENEFIT_IDS}>
            {(id) => (
              <li class="start__leistung">
                <span class="start__leistung-name">{leistungsNameLokal(app.sprache(), id)}</span>
                <span class="klein leise">{text(app.es(), `leistung.${id}.kurz`)}</span>
              </li>
            )}
          </For>
        </ul>
      </section>
    </div>
  );
}
