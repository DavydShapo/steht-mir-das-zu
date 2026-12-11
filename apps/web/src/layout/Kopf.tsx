import { ANGEBOTENE_SPRACHEN, SPRACH_INFO, type UiSprache } from '../i18n/index.ts';
import type { Theme } from '../logik/speicher.ts';
import { useApp } from '../components/kontext.ts';
import { Wahlliste } from '../components/Wahlliste.tsx';
import './Kopf.css';

/** Seitenkopf: Name der App, Sprache und Darstellung. */
export function Kopf() {
  const app = useApp();
  const themes = (): { wert: Theme; label: string }[] => [
    { wert: 'system', label: app.t('theme.system') },
    { wert: 'hell', label: app.t('theme.hell') },
    { wert: 'dunkel', label: app.t('theme.dunkel') },
  ];
  return (
    <header class="kopf">
      <div class="kopf__innen">
        <a class="kopf__marke" href="./" onClick={(e) => (e.preventDefault(), app.aktionen.zumStart())}>
          <span class="kopf__logo" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <path d="M9 16.5l4.5 4.5L23 11.5" />
            </svg>
          </span>
          <span class="kopf__text">
            <span class="kopf__name">{app.t('app.titel')}</span>
            <span class="kopf__untertitel">{app.t('app.untertitel')}</span>
          </span>
        </a>
        <div class="kopf__einstellungen" role="group" aria-label={app.t('app.hauptnavigation')}>
          <Wahlliste<UiSprache>
            id="sprache"
            icon="globus"
            label={app.t('sprache.label')}
            wert={app.sprache()}
            optionen={ANGEBOTENE_SPRACHEN.map((s) => ({ wert: s, label: SPRACH_INFO[s].name, lang: s }))}
            onWahl={(s) => app.aktionen.setSprache(s)}
          />
          <Wahlliste<Theme>
            id="theme"
            icon={app.theme() === 'dunkel' ? 'mond' : app.theme() === 'hell' ? 'sonne' : 'system'}
            label={app.t('theme.label')}
            wert={app.theme()}
            optionen={themes()}
            onWahl={(t) => app.aktionen.setTheme(t)}
          />
        </div>
      </div>
    </header>
  );
}
