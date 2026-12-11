import type { Status } from '@smdz/engine';
import { text } from '@smdz/engine';
import { Icon, type IconName } from './Icon.tsx';
import { useApp } from './kontext.ts';
import './StatusBadge.css';

const ICONS: Record<Status, IconName> = {
  wahrscheinlich: 'pruefen',
  moeglich: 'vielleicht',
  unklar: 'frage',
  eher_nicht: 'nein',
};

/** Ampel-Status: Farbe UND Icon UND Text – nie nur Farbe. */
export function StatusBadge(props: { readonly status: Status }) {
  const app = useApp();
  return (
    <span class="status" data-status={props.status}>
      <Icon name={ICONS[props.status]} groesse="m" />
      <span>{text(app.es(), `status.${props.status}`)}</span>
    </span>
  );
}
