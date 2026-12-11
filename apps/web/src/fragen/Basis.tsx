import { For, Match, Show, Switch } from 'solid-js';
import type { Ausbildung, JaNein, Wohnform } from '@smdz/engine';
import { Auswahl } from '../components/Auswahl.tsx';
import { Feld } from '../components/Feld.tsx';
import { Hinweis } from '../components/Hinweis.tsx';
import { useApp } from '../components/kontext.ts';
import { Zaehler } from '../components/Zaehler.tsx';
import { MAX_KINDER, type Haushalt } from '../logik/entwurf.ts';
import { feldId } from '../logik/validierung.ts';
import { Gruppe } from './Gruppe.tsx';
import { istPaar, jaNein, personenIndizes, personName } from './hilfen.ts';

export function FragePlz() {
  const app = useApp();
  const plzOk = () => /^\d{5}$/.test(app.entwurf.plz);
  const treffer = () => app.plzTreffer();
  return (
    <div class="stapel stapel--gross">
      <Feld
        id={feldId.plz}
        art="plz"
        pflicht
        label={app.t('frage.plz.label')}
        hilfe={app.t('frage.plz.hilfe')}
        wert={app.entwurf.plz}
        onWert={(v) => app.aktionen.setPlz(v)}
      />
      <Show when={plzOk()}>
        <Switch>
          <Match when={treffer().length === 1}>
            <Auswahl
              id={feldId.ort}
              pflicht
              kompakt
              legende={app.t('frage.plz.bestaetigen', { plz: app.entwurf.plz, ort: treffer()[0]?.name ?? '' })}
              optionen={[
                { wert: treffer()[0]?.id ?? '', label: app.t('frage.plz.ja', { ort: treffer()[0]?.name ?? '' }) },
                { wert: 'unbekannt', label: app.t('frage.plz.nein') },
              ]}
              wert={app.entwurf.gemeindeId}
              onWahl={(v) => app.aktionen.aendere((e) => void (e.gemeindeId = v))}
            />
          </Match>
          <Match when={treffer().length > 1}>
            <Auswahl
              id={feldId.ort}
              pflicht
              legende={app.t('frage.plz.mehrere', { plz: app.entwurf.plz })}
              optionen={[
                ...treffer().map((o) => ({ wert: o.id, label: o.name })),
                { wert: 'unbekannt', label: app.t('frage.plz.keiner') },
              ]}
              wert={app.entwurf.gemeindeId}
              onWahl={(v) => app.aktionen.aendere((e) => void (e.gemeindeId = v))}
            />
          </Match>
          <Match when={treffer().length === 0}>
            <Hinweis>
              <p>{app.t('frage.plz.unbekannt')}</p>
            </Hinweis>
          </Match>
        </Switch>
      </Show>
    </div>
  );
}

export function FrageHaushalt() {
  const app = useApp();
  return (
    <Auswahl<Haushalt>
      id={feldId.haushalt}
      pflicht
      legendeVersteckt
      legende={app.t('frage.haushalt.titel')}
      hilfe={app.t('frage.haushalt.hilfe')}
      optionen={[
        { wert: 'allein', label: app.t('frage.haushalt.allein'), hilfe: app.t('frage.haushalt.alleinHilfe') },
        { wert: 'paar', label: app.t('frage.haushalt.paar'), hilfe: app.t('frage.haushalt.paarHilfe') },
      ]}
      wert={app.entwurf.haushalt}
      onWahl={(v) => app.aktionen.aendere((e) => void (e.haushalt = v))}
    />
  );
}

export function FrageAlter() {
  const app = useApp();
  return (
    <div class="stapel stapel--gross">
      <For each={personenIndizes(app)}>
        {(i) => (
          <Feld
            id={feldId.person('alter', i)}
            art="alter"
            pflicht
            label={app.t('frage.alter.label', { person: personName(app, i) })}
            wert={app.entwurf.personen[i]?.alter ?? ''}
            onWert={(v) => app.aktionen.aendere((e) => void (e.personen[i]!.alter = v))}
          />
        )}
      </For>
    </div>
  );
}

export function FrageKinder() {
  const app = useApp();
  return (
    <div class="stapel stapel--gross">
      <p class="leise">{app.t('frage.kinder.hilfe')}</p>
      <Zaehler
        id={feldId.kinderAnzahl}
        label={app.t('frage.kinder.anzahl')}
        weniger={app.t('frage.kinder.weniger')}
        mehr={app.t('frage.kinder.mehr')}
        min={0}
        max={MAX_KINDER}
        wert={app.entwurf.kinder.length}
        onWert={(n) => app.aktionen.setKinderAnzahl(n)}
      />
      <For each={app.entwurf.kinder.map((_, i) => i)}>
        {(i) => (
          <Feld
            id={feldId.kind('alter', i)}
            art="alter"
            pflicht
            label={app.t('frage.kinder.alter', { n: i + 1 })}
            wert={app.entwurf.kinder[i]?.alter ?? ''}
            onWert={(v) => app.aktionen.aendere((e) => void (e.kinder[i]!.alter = v))}
          />
        )}
      </For>
    </div>
  );
}

export function FrageWohnform() {
  const app = useApp();
  return (
    <Auswahl<Wohnform>
      id={feldId.wohnform}
      pflicht
      legendeVersteckt
      legende={app.t('frage.wohnform.titel')}
      optionen={[
        { wert: 'miete', label: app.t('frage.wohnform.miete'), hilfe: app.t('frage.wohnform.mieteHilfe') },
        { wert: 'eigentum', label: app.t('frage.wohnform.eigentum'), hilfe: app.t('frage.wohnform.eigentumHilfe') },
        { wert: 'sonstiges', label: app.t('frage.wohnform.sonstiges'), hilfe: app.t('frage.wohnform.sonstigesHilfe') },
      ]}
      wert={app.entwurf.wohnform}
      onWahl={(v) => app.aktionen.aendere((e) => void (e.wohnform = v))}
    />
  );
}

export function FrageKaltmiete() {
  const app = useApp();
  const w = () => app.entwurf.wohnform;
  return (
    <Feld
      id={feldId.kaltmiete}
      art="betrag"
      pflicht={w() === 'miete' || w() === 'eigentum'}
      label={w() === 'eigentum' ? app.t('frage.kaltmiete.labelEigentum') : app.t('frage.kaltmiete.label')}
      hilfe={
        w() === 'eigentum'
          ? app.t('frage.kaltmiete.hilfeEigentum')
          : w() === 'sonstiges'
            ? app.t('frage.kaltmiete.hilfeSonstiges')
            : app.t('frage.kaltmiete.hilfe')
      }
      wert={app.entwurf.kaltmiete}
      onWert={(v) => app.aktionen.aendere((e) => void (e.kaltmiete = v))}
    />
  );
}

const EINKOMMEN = [
  { feld: 'brutto', key: 'einkommen.brutto', hilfe: 'einkommen.bruttoHilfe' },
  { feld: 'rente', key: 'einkommen.rente' },
  { feld: 'lohnersatz', key: 'einkommen.lohnersatz' },
  { feld: 'sonstiges', key: 'einkommen.sonstiges', hilfe: 'einkommen.sonstigesHilfe' },
] as const;

export function FrageEinkommen() {
  const app = useApp();
  return (
    <div class="stapel stapel--gross">
      <p class="leise">{app.t('frage.einkommen.hilfe')}</p>
      <For each={personenIndizes(app)}>
        {(i) => (
          <Gruppe legende={personName(app, i)} zeigen={istPaar(app)}>
            <For each={EINKOMMEN}>
              {(f) => (
                <Feld
                  id={feldId.person(f.feld, i)}
                  art="betrag"
                  pflicht={false}
                  label={app.t(f.key)}
                  {...('hilfe' in f ? { hilfe: app.t(f.hilfe) } : {})}
                  wert={app.entwurf.personen[i]?.[f.feld] ?? ''}
                  onWert={(v) => app.aktionen.aendere((e) => void (e.personen[i]![f.feld] = v))}
                />
              )}
            </For>
          </Gruppe>
        )}
      </For>
    </div>
  );
}

export function FrageAusbildung() {
  const app = useApp();
  const optionen = () => (['keine', 'schule', 'ausbildung', 'studium'] as const).map((w) => ({ wert: w, label: app.t(`frage.ausbildung.${w}`) }));
  return (
    <div class="stapel stapel--gross">
      <For each={personenIndizes(app)}>
        {(i) => (
          <Auswahl<Ausbildung>
            id={feldId.person('ausbildung', i)}
            pflicht
            kompakt
            legendeVersteckt={!istPaar(app)}
            legende={istPaar(app) ? personName(app, i) : app.t('frage.ausbildung.titel')}
            optionen={optionen()}
            wert={app.entwurf.personen[i]?.ausbildung ?? ''}
            onWahl={(v) => app.aktionen.aendere((e) => void (e.personen[i]!.ausbildung = v))}
          />
        )}
      </For>
    </div>
  );
}

export function FrageBezug() {
  const app = useApp();
  return (
    <Auswahl<JaNein>
      id={feldId.bezug}
      pflicht
      kompakt
      legendeVersteckt
      legende={app.t('frage.bezug.titel')}
      hilfe={app.t('frage.bezug.hilfe')}
      optionen={jaNein(app)}
      wert={app.entwurf.bezug}
      onWahl={(v) => app.aktionen.aendere((e) => void (e.bezug = v))}
    />
  );
}
