import { For, Show } from 'solid-js';
import { lohntSichAntrag, type BenefitResult } from '@smdz/engine';
import { Hinweis } from '../components/Hinweis.tsx';
import { Icon } from '../components/Icon.tsx';
import { Karte } from '../components/Karte.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { useApp } from '../components/kontext.ts';
import { datumFormat } from '../i18n/index.ts';
import { betragText, leistungsKurzLokal, leistungsNameLokal } from '../logik/anzeige.ts';
import { TextListe } from './Abschnitt.tsx';
import { Antragshilfe } from './Antragshilfe.tsx';
import { DeutscherName } from './LeistungKurz.tsx';
import './LeistungsKarte.css';

/** Ergebnis einer Leistung mit Begründung, Quellen und Antragshilfe. */
export function LeistungsKarte(props: { readonly l: BenefitResult }) {
  const app = useApp();
  const titelId = () => `leistung-${props.l.id}`;
  return (
    <Karte status={props.l.status} titelId={titelId()} class="leistung">
      <div class="leistung__kopf">
        <div class="leistung__namen">
          <h3 id={titelId()}>{leistungsNameLokal(app.sprache(), props.l.id, props.l.variante)}</h3>
          <DeutscherName id={props.l.id} variante={props.l.variante} />
          <p class="leise">{leistungsKurzLokal(app.sprache(), props.l.id, props.l.variante)}</p>
        </div>
        <StatusBadge status={props.l.status} />
      </div>

      <p class="leistung__status-text">{app.t(`status.${props.l.status}.text`)}</p>

      <Show when={betragText(app.sprache(), props.l.betragMonat)}>
        {(b) => (
          <p class="leistung__betrag">
            <span class="leistung__betrag-label">{app.t('betrag.label')}</span>
            <span class="leistung__betrag-wert">{b()}</span>
          </p>
        )}
      </Show>

      <Show when={props.l.einschaetzung}>
        <Hinweis titel={app.t('einschaetzung.label')}>
          <p>{app.t(props.l.status === 'eher_nicht' ? 'einschaetzung.textNicht' : 'einschaetzung.text')}</p>
        </Hinweis>
      </Show>

      <TextListe titel={app.t('abschnitt.gruende')} texte={props.l.gruende} />
      <TextListe titel={app.t('abschnitt.wechselwirkungen')} texte={props.l.wechselwirkungen} />

      <details class="leistung__details">
        <summary>{app.t('abschnitt.details')}</summary>
        <div class="stapel">
          <TextListe titel={app.t('abschnitt.annahmen')} texte={props.l.annahmen} />
          <Show when={props.l.quellen.length > 0}>
            <div class="abschnitt">
              <h4 class="abschnitt__titel">{app.t('abschnitt.quellen')}</h4>
              <ul class="quellen">
                <For each={props.l.quellen}>
                  {(q) => (
                    <li class="quelle">
                      <Icon name="quelle" />
                      <div>
                        <a href={q.url} target="_blank" rel="noopener noreferrer">
                          {q.title}
                          <span class="visuell-versteckt"> {app.t('link.extern')}</span>
                        </a>
                        <p class="klein leise">
                          {app.t('quelle.gueltigAb', { datum: datumFormat(app.sprache(), q.gueltigAb) })} ·{' '}
                          {app.t('quelle.geprueft', { datum: datumFormat(app.sprache(), q.geprueftAm) })}
                        </p>
                      </div>
                    </li>
                  )}
                </For>
              </ul>
            </div>
          </Show>
        </div>
      </details>

      <Show when={lohntSichAntrag(props.l) || props.l.status === 'unklar'}>
        <Antragshilfe id={props.l.id} variante={props.l.variante} />
      </Show>
    </Karte>
  );
}
