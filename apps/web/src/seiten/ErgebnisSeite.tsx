import { For } from 'solid-js';
import { Button } from '../components/Button.tsx';
import { Hinweis } from '../components/Hinweis.tsx';
import { Karte } from '../components/Karte.tsx';
import { useApp } from '../components/kontext.ts';
import { Stepper } from '../components/Stepper.tsx';
import { STATUS_REIHENFOLGE } from '../logik/anzeige.ts';
import { alsJson, alsText, herunterladen } from '../logik/export.ts';
import { LeistungsKarte } from './LeistungsKarte.tsx';
import { Regelstand } from './Regelstand.tsx';
import { SeitenTitel } from './Seite.tsx';
import './ErgebnisSeite.css';

/** Ergebnis: Hinweise, Regelstand, Leistungen, Export. */
export function ErgebnisSeite() {
  const app = useApp();
  const sortiert = () =>
    [...app.ergebnis().leistungen].sort((a, b) => STATUS_REIHENFOLGE.indexOf(a.status) - STATUS_REIHENFOLGE.indexOf(b.status));
  const dateiname = (endung: string) => `${app.t('aktionen.dateiname')}-${app.stichtag}.${endung}`;

  return (
    <div class="seite seite--breit ergebnis">
      <div class="ergebnis__nur-bildschirm">
        <Stepper />
      </div>
      <div class="ergebnis__kopf">
        <SeitenTitel>{app.t('ergebnis.titel')}</SeitenTitel>
        <p class="ergebnis__intro">{app.t('ergebnis.intro')}</p>
        <Hinweis art="warnung" titel={app.t('ergebnis.disclaimerTitel')}>
          <p>{app.t('ergebnis.disclaimer')}</p>
        </Hinweis>
      </div>

      <Regelstand />

      <section class="ergebnis__leistungen" aria-labelledby="leistungen-titel">
        <h2 id="leistungen-titel">{app.t('ergebnis.leistungen')}</h2>
        <div class="ergebnis__raster">
          <For each={sortiert()}>{(l) => <LeistungsKarte l={l} />}</For>
        </div>
      </section>

      <Karte titelId="aktionen-titel" class="ergebnis__nur-bildschirm">
        <h2 id="aktionen-titel">{app.t('aktionen.titel')}</h2>
        <div class="aktionsleiste">
          <Button variante="primaer" icon="drucken" onClick={() => window.print()}>
            {app.t('aktionen.drucken')}
          </Button>
          <Button
            variante="sekundaer"
            icon="download"
            onClick={() =>
              herunterladen(dateiname('txt'), alsText(app.sprache(), app.regeln, app.antworten(), app.ergebnis(), app.stichtag), 'text/plain')
            }
          >
            {app.t('aktionen.text')}
          </Button>
          <Button
            variante="sekundaer"
            icon="download"
            onClick={() => herunterladen(dateiname('json'), alsJson(app.antworten(), app.ergebnis(), new Date().toISOString()), 'application/json')}
          >
            {app.t('aktionen.json')}
          </Button>
        </div>
        <div class="aktionsleiste">
          <Button variante="leise" icon="stift" onClick={() => app.aktionen.aendern()}>
            {app.t('aktionen.aendern')}
          </Button>
          <Button variante="leise" icon="neu" onClick={() => app.aktionen.neu()}>
            {app.t('aktionen.neu')}
          </Button>
        </div>
      </Karte>
    </div>
  );
}
