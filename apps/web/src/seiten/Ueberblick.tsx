import { For } from 'solid-js';
import { Button } from '../components/Button.tsx';
import { useApp } from '../components/kontext.ts';
import { Stepper } from '../components/Stepper.tsx';
import { STATUS_REIHENFOLGE } from '../logik/anzeige.ts';
import { zusatzfragen } from '../logik/ablauf.ts';
import { LeistungKurz } from './LeistungKurz.tsx';
import { SeitenTitel } from './Seite.tsx';
import './Ueberblick.css';

/** Zwischenergebnis (Ampel) nach den Basisfragen. */
export function Ueberblick() {
  const app = useApp();
  const anzahl = () => zusatzfragen(app.ergebnis()).length;
  const sortiert = () =>
    [...app.ergebnis().leistungen].sort((a, b) => STATUS_REIHENFOLGE.indexOf(a.status) - STATUS_REIHENFOLGE.indexOf(b.status));
  return (
    <div class="seite">
      <Stepper />
      <div class="ueberblick">
        <SeitenTitel>{app.t('zwischen.titel')}</SeitenTitel>
        <p>{anzahl() > 0 ? app.t('zwischen.text') : app.t('zwischen.textFertig')}</p>
        <ul class="ueberblick__liste">
          <For each={sortiert()}>{(l) => <LeistungKurz l={l} />}</For>
        </ul>
        <div class="aktionsleiste">
          <Button variante="leise" icon="pfeilZurueck" onClick={() => app.aktionen.zurueck()}>
            {app.t('nav.zurueck')}
          </Button>
          <div class="aktionsleiste aktionsleiste__rechts">
            {anzahl() > 0 ? (
              <>
                <Button variante="sekundaer" onClick={() => app.aktionen.zumErgebnis()}>
                  {app.t('zwischen.direkt')}
                </Button>
                <Button variante="primaer" gross iconHinten="pfeilVor" onClick={() => app.aktionen.weiter()}>
                  {app.t('zwischen.genauer', { anzahl: anzahl() })}
                </Button>
              </>
            ) : (
              <Button variante="primaer" gross iconHinten="pfeilVor" onClick={() => app.aktionen.zumErgebnis()}>
                {app.t('nav.zumErgebnis')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
