import { For, Show } from 'solid-js';
import { Icon } from './Icon.tsx';
import { useApp } from './kontext.ts';
import './FehlerListe.css';

export const FEHLER_LISTE_ID = 'fehler-liste';

/** Beschriftung eines Feldes aus dem DOM (Label oder Legende). */
function beschriftung(id: string): string {
  const el = document.getElementById(id);
  if (!el) return '';
  const quelle = el instanceof HTMLInputElement ? el.labels?.[0] : el.querySelector('legend');
  if (!quelle) return '';
  const kopie = quelle.cloneNode(true) as HTMLElement;
  kopie.querySelectorAll('.markierung').forEach((n) => n.remove());
  return (kopie.textContent ?? '').trim();
}

/** Fokussiert das Feld (bei Gruppen: das erste Eingabeelement). */
function fokussiere(id: string): void {
  const el = document.getElementById(id);
  const ziel = el instanceof HTMLInputElement ? el : el?.querySelector('input');
  ziel?.focus();
  ziel?.scrollIntoView({ block: 'center' });
}

/** Fehlerzusammenfassung oben – mit Links zu den Feldern. */
export function FehlerListe() {
  const app = useApp();
  return (
    <Show when={app.fehler().length > 0}>
      <div class="fehler-liste" id={FEHLER_LISTE_ID} tabindex="-1" role="alert" aria-labelledby={`${FEHLER_LISTE_ID}-titel`}>
        <p class="fehler-liste__titel" id={`${FEHLER_LISTE_ID}-titel`}>
          <Icon name="warnung" groesse="m" />
          {app.t('fehler.titel')}
        </p>
        <ul>
          <For each={app.fehler()}>
            {(f) => (
              <li>
                <a
                  href={`#${f.feld}`}
                  onClick={(e) => {
                    e.preventDefault();
                    fokussiere(f.feld);
                  }}
                >
                  {[beschriftung(f.feld), app.t(f.key)].filter((x) => x !== '').join(': ')}
                </a>
              </li>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
}
