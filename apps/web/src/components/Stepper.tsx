import { For, Show } from 'solid-js';
import { BASISFRAGEN } from '@smdz/engine';
import type { UiKey } from '../i18n/index.ts';
import { Icon } from './Icon.tsx';
import { useApp } from './kontext.ts';
import './Stepper.css';

const PHASEN: readonly { art: 'basis' | 'ueberblick' | 'vertiefung' | 'ergebnis'; key: UiKey }[] = [
  { art: 'basis', key: 'phase.fragen' },
  { art: 'ueberblick', key: 'phase.ueberblick' },
  { art: 'vertiefung', key: 'phase.genauer' },
  { art: 'ergebnis', key: 'phase.ergebnis' },
];

/** Fortschritt: Phasen-Leiste plus Balken „Frage n von m“. */
export function Stepper() {
  const app = useApp();
  const aktuell = () => PHASEN.findIndex((p) => p.art === app.phase().art);
  const zaehler = () => {
    const p = app.phase();
    if (p.art === 'basis') return { n: p.index + 1, gesamt: BASISFRAGEN.length, key: 'fortschritt.frage' as const };
    if (p.art === 'vertiefung') return { n: p.index + 1, gesamt: app.vertiefung().length, key: 'fortschritt.genauer' as const };
    return undefined;
  };
  return (
    <nav class="stepper" aria-label={app.t('nav.schritte')}>
      <ol class="stepper__liste">
        <For each={PHASEN}>
          {(p, i) => (
            <li
              class={['stepper__schritt', { 'stepper__schritt--fertig': i() < aktuell(), 'stepper__schritt--aktuell': i() === aktuell() }]}
              aria-current={i() === aktuell() ? 'step' : undefined}
            >
              <span class="stepper__punkt" aria-hidden="true">
                <Show when={i() < aktuell()} fallback={i() + 1}>
                  <Icon name="check" />
                </Show>
              </span>
              <span class="stepper__name">
                {app.t(p.key)}
                <Show when={i() < aktuell()}>
                  <span class="visuell-versteckt"> ({app.t('phase.erledigt')})</span>
                </Show>
              </span>
            </li>
          )}
        </For>
      </ol>
      <Show when={zaehler()}>
        {(z) => (
          <div class="stepper__balken-zeile">
            <p class="stepper__text">{app.t(z().key, { n: z().n, gesamt: z().gesamt })}</p>
            <div class="stepper__balken" aria-hidden="true">
              <div class="stepper__fuellung" style={{ 'inline-size': `${(z().n / z().gesamt) * 100}%` }} />
            </div>
          </div>
        )}
      </Show>
    </nav>
  );
}
