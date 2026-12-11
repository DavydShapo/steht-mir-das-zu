import { createEffect, Match, Switch } from 'solid-js';
import { Kopf } from './layout/Kopf.tsx';
import { Fuss } from './layout/Fuss.tsx';
import { AppKontext, erzeugeAppZustand } from './state/app.ts';
import { FrageSeite } from './seiten/FrageSeite.tsx';
import { StartSeite } from './seiten/StartSeite.tsx';
import { Ueberblick } from './seiten/Ueberblick.tsx';
import { ErgebnisSeite } from './seiten/ErgebnisSeite.tsx';
import { SEITEN_TITEL_ID } from './seiten/Seite.tsx';
import { frageTitel } from './fragen/index.ts';
import { BASISFRAGEN } from '@smdz/engine';
import { SPRACH_INFO } from './i18n/index.ts';
import './App.css';

export function App() {
  const app = erzeugeAppZustand();

  // <html lang/dir> und Theme folgen dem Zustand.
  createEffect(
    () => ({ lang: app.sprache(), dir: app.dir(), theme: app.theme(), titel: app.t('app.titel') }),
    (v) => {
      const html = document.documentElement;
      html.lang = SPRACH_INFO[v.lang].locale.split('-')[0] ?? v.lang;
      html.dir = v.dir;
      if (v.theme === 'system') delete html.dataset['theme'];
      else html.dataset['theme'] = v.theme;
      document.title = v.titel;
    },
  );

  // Speichern nur mit Häkchen (zuSpeichern ist sonst undefined).
  createEffect(
    () => app.zuSpeichern(),
    (d) => app.sichern(d),
  );

  // Schrittwechsel: Fokus auf die Überschrift und Ansage für Screenreader.
  const schritt = () => {
    const p = app.phase();
    return p.art === 'basis' || p.art === 'vertiefung' ? `${p.art}-${p.index}` : p.art;
  };
  createEffect(
    () => ({ key: schritt(), ansage: ansageText() }),
    (v) => {
      app.aktionen.ansagen(v.ansage);
      requestAnimationFrame(() => {
        const h = document.getElementById(SEITEN_TITEL_ID);
        if (h && document.activeElement !== h) h.focus({ preventScroll: false });
        window.scrollTo({ top: 0 });
      });
    },
    { defer: true },
  );

  function ansageText(): string {
    const p = app.phase();
    const id = app.frage();
    if (id && p.art === 'basis') {
      return app.t('ansage.schritt', { titel: frageTitel(app, id), fortschritt: app.t('fortschritt.frage', { n: p.index + 1, gesamt: BASISFRAGEN.length }) });
    }
    if (id && p.art === 'vertiefung') {
      return app.t('ansage.schritt', {
        titel: frageTitel(app, id),
        fortschritt: app.t('fortschritt.genauer', { n: p.index + 1, gesamt: app.vertiefung().length }),
      });
    }
    if (p.art === 'ueberblick') return app.t('zwischen.titel');
    if (p.art === 'ergebnis') return app.t('ergebnis.ansage');
    return app.t('start.titel');
  }

  return (
    <AppKontext value={app}>
      <a class="skip-link" href={`#${SEITEN_TITEL_ID}`}>
        {app.t('app.skip')}
      </a>
      <Kopf />
      <main class="haupt" id="inhalt">
        <Switch>
          <Match when={app.phase().art === 'start'}>
            <StartSeite />
          </Match>
          <Match when={app.frage()}>{(id) => <FrageSeite frage={id()} />}</Match>
          <Match when={app.phase().art === 'ueberblick'}>
            <Ueberblick />
          </Match>
          <Match when={app.phase().art === 'ergebnis'}>
            <ErgebnisSeite />
          </Match>
        </Switch>
      </main>
      <Fuss />
      <div class="visuell-versteckt" role="status" aria-live="polite" aria-atomic="true">
        {app.ansage()}
      </div>
    </AppKontext>
  );
}
