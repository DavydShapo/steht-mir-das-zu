import { Show } from 'solid-js';
import type { BenefitResult } from '@smdz/engine';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { useApp } from '../components/kontext.ts';
import { betragText, leistungsNameDe, leistungsNameLokal } from '../logik/anzeige.ts';
import './LeistungKurz.css';

/** Deutscher Name zusätzlich, wenn die UI nicht Deutsch ist. */
export function DeutscherName(props: { readonly id: BenefitResult['id']; readonly variante?: BenefitResult['variante'] }) {
  const app = useApp();
  return (
    <Show when={leistungsNameLokal(app.sprache(), props.id, props.variante) !== leistungsNameDe(props.id, props.variante)}>
      <p class="deutscher-name">
        {app.t('leistung.deutsch')}: <span lang="de">{leistungsNameDe(props.id, props.variante)}</span>
      </p>
    </Show>
  );
}

/** Kompakte Zeile für den Überblick: Name, Ampel, Betrag. */
export function LeistungKurz(props: { readonly l: BenefitResult }) {
  const app = useApp();
  return (
    <li class="kurz" data-status={props.l.status}>
      <div class="kurz__name">
        <span class="kurz__titel">{leistungsNameLokal(app.sprache(), props.l.id, props.l.variante)}</span>
        <DeutscherName id={props.l.id} variante={props.l.variante} />
        <Show when={betragText(app.sprache(), props.l.betragMonat)}>{(b) => <span class="kurz__betrag">{b()}</span>}</Show>
      </div>
      <StatusBadge status={props.l.status} />
    </li>
  );
}
