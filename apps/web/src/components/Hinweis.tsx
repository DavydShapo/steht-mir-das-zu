import type { JSX } from '@solidjs/web';
import { Icon, type IconName } from './Icon.tsx';
import './Hinweis.css';

type Art = 'info' | 'warnung' | 'privat';

const ICONS: Record<Art, IconName> = { info: 'info', warnung: 'warnung', privat: 'schloss' };

/** Hervorgehobener Hinweiskasten. */
export function Hinweis(props: { readonly art?: Art; readonly titel?: string; readonly children: JSX.Element }) {
  return (
    <div class={['hinweis', `hinweis--${props.art ?? 'info'}`]}>
      <Icon name={ICONS[props.art ?? 'info']} groesse="m" />
      <div class="hinweis__inhalt">
        {props.titel && <p class="hinweis__titel">{props.titel}</p>}
        {props.children}
      </div>
    </div>
  );
}
