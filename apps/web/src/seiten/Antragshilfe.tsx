import { createSignal, For, Show } from 'solid-js';
import { antragshilfe, formatiere, formloserAntrag, type BenefitId } from '@smdz/engine';
import { Button, LinkButton } from '../components/Button.tsx';
import { Hinweis } from '../components/Hinweis.tsx';
import { useApp } from '../components/kontext.ts';
import './Antragshilfe.css';

/** Wo und wie beantragen: Stelle, Link, Unterlagen-Checkliste, Frist, formloser Antrag. */
export function Antragshilfe(props: { readonly id: BenefitId; readonly variante?: 'grundsicherungsgeld' | 'alter' | undefined }) {
  const app = useApp();
  const hilfe = () => antragshilfe(app.regeln, app.antworten(), app.ergebnis().ort.gemeindeId, props.id, props.variante);
  const [kopiert, setKopiert] = createSignal('');
  let textfeld: HTMLTextAreaElement | undefined;

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(formloserAntrag(props.id, props.variante));
      setKopiert(app.t('antrag.formlosKopiert'));
    } catch {
      textfeld?.select();
      setKopiert(app.t('antrag.formlosFehler'));
    }
  }

  const basis = `antrag-${props.id}`;
  return (
    <section class="antrag" aria-labelledby={`${basis}-titel`}>
      <h4 id={`${basis}-titel`} class="antrag__titel">
        {app.t('abschnitt.antrag')}
      </h4>
      <p>
        <strong>{app.t('antrag.wo')}</strong> {app.fmt(hilfe().wo)}
      </p>
      <div>
        <LinkButton href={hilfe().link} variante="sekundaer" icon="extern" extern={app.t('link.extern')}>
          {hilfe().linkOrtsgenau && app.ergebnis().ort.name
            ? app.t('antrag.linkOrt', { ort: app.ergebnis().ort.name ?? '' })
            : app.t('antrag.link')}
        </LinkButton>
      </div>
      <fieldset class="checkliste">
        <legend class="checkliste__titel">{app.t('antrag.unterlagen')}</legend>
        <p class="klein leise">{app.t('antrag.unterlagenHinweis')}</p>
        <ul class="checkliste__liste">
          <For each={hilfe().unterlagen}>
            {(u, i) => (
              <li>
                <input type="checkbox" id={`${basis}-u-${i()}`} class="checkliste__box" />
                <label for={`${basis}-u-${i()}`}>{app.fmt(u)}</label>
              </li>
            )}
          </For>
        </ul>
      </fieldset>
      <Hinweis art="warnung" titel={app.t('antrag.frist')}>
        <p>{app.fmt(hilfe().frist)}</p>
      </Hinweis>
      <details class="formlos">
        <summary class="formlos__kopf">{formatiere(app.es(), { key: 'formlos.titel' })}</summary>
        <div class="formlos__inhalt stapel">
          <p>{formatiere(app.es(), { key: 'formlos.erklaerung' })}</p>
          <Show when={app.es() !== 'de'}>
            <p class="klein leise">{app.t('antrag.formlosDeutsch')}</p>
          </Show>
          <label class="visuell-versteckt" for={`${basis}-formlos`}>
            {app.t('antrag.formlosFeld')}
          </label>
          <textarea
            id={`${basis}-formlos`}
            ref={(el) => (textfeld = el)}
            class="formlos__text"
            lang="de"
            dir="ltr"
            readonly
            rows={14}
            value={formloserAntrag(props.id, props.variante)}
          />
          <div class="zeile">
            <Button variante="sekundaer" icon="kopieren" onClick={() => void kopieren()}>
              {app.t('antrag.formlosKopieren')}
            </Button>
            <p class="klein" role="status">
              {kopiert()}
            </p>
          </div>
        </div>
      </details>
    </section>
  );
}
