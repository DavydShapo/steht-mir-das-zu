import { Show } from 'solid-js';
import { Dynamic } from '@solidjs/web';
import { flush } from 'solid-js';
import { BASISFRAGEN, type QuestionId } from '@smdz/engine';
import { Button } from '../components/Button.tsx';
import { FEHLER_LISTE_ID, FehlerListe } from '../components/FehlerListe.tsx';
import { useApp } from '../components/kontext.ts';
import { Stepper } from '../components/Stepper.tsx';
import { FRAGE_BAUTEILE, frageTitel } from '../fragen/index.ts';
import { SeitenTitel } from './Seite.tsx';
import './FrageSeite.css';

/** Eine Frage pro Seite. Enter = Weiter (Formular-Submit). */
export function FrageSeite(props: { readonly frage: QuestionId }) {
  const app = useApp();
  const vertiefung = () => app.phase().art === 'vertiefung';
  const letzteBasis = () => app.phase().art === 'basis' && props.frage === BASISFRAGEN[BASISFRAGEN.length - 1];

  function absenden(e: SubmitEvent) {
    e.preventDefault();
    const fehler = app.aktionen.weiter();
    if (fehler.length > 0) {
      flush();
      document.getElementById(FEHLER_LISTE_ID)?.focus();
    }
  }

  return (
    <div class="seite">
      <Stepper />
      <form class="frage" novalidate onSubmit={absenden}>
        <SeitenTitel>{frageTitel(app, props.frage)}</SeitenTitel>
        <FehlerListe />
        <div class="frage__inhalt">
          <Dynamic component={FRAGE_BAUTEILE[props.frage]} />
        </div>
        <div class="aktionsleiste frage__nav">
          <Button variante="leise" icon="pfeilZurueck" onClick={() => app.aktionen.zurueck()}>
            {app.t('nav.zurueck')}
          </Button>
          <div class="aktionsleiste aktionsleiste__rechts">
            <Show when={vertiefung()}>
              <Button variante="sekundaer" onClick={() => app.aktionen.ueberspringen()}>
                {app.t('nav.ueberspringen')}
              </Button>
            </Show>
            <Button type="submit" variante="primaer" gross iconHinten="pfeilVor">
              {letzteBasis() ? app.t('nav.auswerten') : app.t('nav.weiter')}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
