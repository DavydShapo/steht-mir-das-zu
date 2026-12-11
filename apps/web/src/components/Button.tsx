import type { JSX } from '@solidjs/web';
import { Icon, type IconName } from './Icon.tsx';
import './Button.css';

type Variante = 'primaer' | 'sekundaer' | 'leise' | 'gefahr';

interface GemeinsameProps {
  readonly variante?: Variante;
  readonly icon?: IconName;
  /** Icon hinter dem Text (z. B. Pfeil „Weiter“). */
  readonly iconHinten?: IconName;
  readonly gross?: boolean;
  readonly children: JSX.Element;
}

interface ButtonProps extends GemeinsameProps {
  readonly type?: 'button' | 'submit';
  readonly onClick?: (e: MouseEvent) => void;
  readonly id?: string;
  readonly 'aria-describedby'?: string;
}

function klassen(p: GemeinsameProps) {
  return ['knopf', `knopf--${p.variante ?? 'sekundaer'}`, { 'knopf--gross': p.gross === true }];
}

function Inhalt(p: GemeinsameProps) {
  const richtung = (n: IconName) => n === 'pfeilVor' || n === 'pfeilZurueck';
  return (
    <>
      {p.icon && <Icon name={p.icon} groesse="m" richtung={richtung(p.icon)} />}
      <span>{p.children}</span>
      {p.iconHinten && <Icon name={p.iconHinten} groesse="m" richtung={richtung(p.iconHinten)} />}
    </>
  );
}

/** Einheitlicher Knopf für alle Aktionen. */
export function Button(props: ButtonProps) {
  return (
    <button
      type={props.type ?? 'button'}
      class={klassen(props)}
      onClick={(e) => props.onClick?.(e)}
      id={props.id}
      aria-describedby={props['aria-describedby']}
    >
      <Inhalt {...props} />
    </button>
  );
}

interface LinkButtonProps extends GemeinsameProps {
  readonly href: string;
  /** Externer Link: neues Fenster + Hinweis für Screenreader. */
  readonly extern?: string;
}

/** Link im Knopf-Aussehen (z. B. zur Antragsstelle). */
export function LinkButton(props: LinkButtonProps) {
  return (
    <a
      class={klassen(props)}
      href={props.href}
      target={props.extern ? '_blank' : undefined}
      rel={props.extern ? 'noopener noreferrer' : undefined}
    >
      <Inhalt {...props} />
      {props.extern && <span class="visuell-versteckt"> {props.extern}</span>}
    </a>
  );
}
