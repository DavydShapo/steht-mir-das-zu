import { For } from 'solid-js';
import type { Betreuung, JaNein } from '@smdz/engine';
import { Auswahl } from '../components/Auswahl.tsx';
import { Feld } from '../components/Feld.tsx';
import { useApp } from '../components/kontext.ts';
import { leseBetrag, type MietstufeWahl } from '../logik/entwurf.ts';
import { feldId } from '../logik/validierung.ts';
import { jaNein, personenIndizes, personName } from './hilfen.ts';

const kindIndizes = (n: number) => Array.from({ length: n }, (_, i) => i);

export function FrageMietstufe() {
  const app = useApp();
  const optionen = () => [
    ...(['1', '2', '3', '4', '5', '6', '7'] as const).map((n) => ({ wert: n, label: app.t('frage.mietstufe.stufe', { n }) })),
    { wert: 'unbekannt' as const, label: app.t('frage.mietstufe.weissNicht') },
  ];
  return (
    <Auswahl<Exclude<MietstufeWahl, ''>>
      id={feldId.mietstufe}
      pflicht={false}
      kompakt
      legendeVersteckt
      legende={app.t('frage.mietstufe.titel')}
      hilfe={app.t('frage.mietstufe.hilfe')}
      optionen={optionen()}
      wert={app.entwurf.mietstufe}
      onWahl={(v) => app.aktionen.aendere((e) => void (e.mietstufe = v))}
    />
  );
}

export function FrageHeizkosten() {
  const app = useApp();
  return (
    <Feld
      id={feldId.heizkosten}
      art="betrag"
      pflicht={false}
      label={app.t('frage.heizkosten.label')}
      hilfe={app.t('frage.heizkosten.hilfe')}
      wert={app.entwurf.heizkosten}
      onWert={(v) => app.aktionen.aendere((e) => void (e.heizkosten = v))}
    />
  );
}

export function FrageNetto() {
  const app = useApp();
  // Nur Personen mit Lohn fragen; gibt es keine, alle Erwachsenen.
  const personen = () => {
    const mitLohn = personenIndizes(app).filter((i) => (leseBetrag(app.entwurf.personen[i]?.brutto ?? '') ?? 0) > 0);
    return mitLohn.length > 0 ? mitLohn : personenIndizes(app);
  };
  return (
    <div class="stapel stapel--gross">
      <p class="leise">{app.t('frage.netto.hilfe')}</p>
      <For each={personen()}>
        {(i) => (
          <Feld
            id={feldId.person('netto', i)}
            art="betrag"
            pflicht={false}
            label={app.t('frage.netto.label', { person: personName(app, i) })}
            wert={app.entwurf.personen[i]?.netto ?? ''}
            onWert={(v) => app.aktionen.aendere((e) => void (e.personen[i]!.netto = v))}
          />
        )}
      </For>
    </div>
  );
}

export function FrageUnterhalt() {
  const app = useApp();
  return (
    <div class="stapel stapel--gross">
      <p class="leise">{app.t('frage.unterhalt.hilfe')}</p>
      <For each={kindIndizes(app.entwurf.kinder.length)}>
        {(i) => (
          <Feld
            id={feldId.kind('unterhalt', i)}
            art="betrag"
            pflicht={false}
            label={app.t('frage.unterhalt.label', { n: i + 1 })}
            wert={app.entwurf.kinder[i]?.unterhalt ?? ''}
            onWert={(v) => app.aktionen.aendere((e) => void (e.kinder[i]!.unterhalt = v))}
          />
        )}
      </For>
    </div>
  );
}

export function FrageBetreuung() {
  const app = useApp();
  const optionen = () => (['kita', 'schule', 'ausbildung', 'keine'] as const).map((w) => ({ wert: w, label: app.t(`frage.betreuung.${w}`) }));
  return (
    <div class="stapel stapel--gross">
      <For each={kindIndizes(app.entwurf.kinder.length)}>
        {(i) => (
          <Auswahl<Betreuung>
            id={feldId.kind('betreuung', i)}
            pflicht={false}
            legende={`${app.t('kind.n', { n: i + 1 })} (${app.entwurf.kinder[i]?.alter ?? ''} ${app.t('feld.jahre')})`}
            optionen={optionen()}
            wert={app.entwurf.kinder[i]?.betreuung ?? ''}
            onWahl={(v) => app.aktionen.aendere((e) => void (e.kinder[i]!.betreuung = v))}
          />
        )}
      </For>
    </div>
  );
}

export function FrageSchwerbehinderung() {
  const app = useApp();
  return (
    <div class="stapel stapel--gross">
      <p class="leise">{app.t('frage.schwerbehinderung.hilfe')}</p>
      <For each={personenIndizes(app)}>
        {(i) => (
          <Auswahl<JaNein>
            id={feldId.person('schwerbehindert', i)}
            pflicht={false}
            kompakt
            legende={app.t('frage.schwerbehinderung.person', { person: personName(app, i) })}
            optionen={jaNein(app)}
            wert={app.entwurf.personen[i]?.schwerbehindert ?? ''}
            onWahl={(v) => app.aktionen.aendere((e) => void (e.personen[i]!.schwerbehindert = v))}
          />
        )}
      </For>
    </div>
  );
}

export function FrageVermoegen() {
  const app = useApp();
  return (
    <Auswahl<JaNein>
      id={feldId.vermoegen}
      pflicht={false}
      kompakt
      legendeVersteckt
      legende={app.t('frage.vermoegen.titel')}
      hilfe={app.t('frage.vermoegen.hilfe')}
      optionen={[
        { wert: 'ja', label: app.t('frage.vermoegen.ja') },
        { wert: 'nein', label: app.t('frage.vermoegen.nein') },
      ]}
      wert={app.entwurf.vermoegen}
      onWahl={(v) => app.aktionen.aendere((e) => void (e.vermoegen = v))}
    />
  );
}

