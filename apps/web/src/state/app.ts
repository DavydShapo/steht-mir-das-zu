import { createContext, createMemo, createSignal, createStore, deep, flush, snapshot, type Accessor } from 'solid-js';
import {
  BASISFRAGEN,
  check,
  formatiere,
  gemeindenFuerPlz,
  regelwerkFuer,
  type CheckResult,
  type Message,
  type OrtsEbene,
  type QuestionId,
  type RuleSet,
  type Sprache,
} from '@smdz/engine';
import { browserSprache, engineSprache, SPRACH_INFO, uebersetze, type UiKey, type UiSprache } from '../i18n/index.ts';
import { aktuelleFrage, START, weiter, zurueck, zusatzfragen, type Phase } from '../logik/ablauf.ts';
import { leererEntwurf, leeresKind, MAX_KINDER, zuAntworten, type Entwurf } from '../logik/entwurf.ts';
import { lade, loesche, speichere, type Ablage, type Gespeichert, type Theme } from '../logik/speicher.ts';
import { validiere, type Fehler } from '../logik/validierung.ts';

/** Heutiges Datum als ISO (lokale Zeit). */
export function heuteIso(jetzt = new Date()): string {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${jetzt.getFullYear()}-${z(jetzt.getMonth() + 1)}-${z(jetzt.getDate())}`;
}

function sichereAblage(): Ablage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Gesamter App-Zustand. Wird im App-Bauteil erzeugt und per Kontext geteilt.
 * Alles Rechnen passiert in der Engine; hier nur Ablauf und Formularzustand.
 */
export function erzeugeAppZustand() {
  const ablage = sichereAblage();
  const geladen = ablage ? lade(ablage) : undefined;
  const stichtag = heuteIso();
  const regeln: RuleSet = regelwerkFuer(stichtag).regeln;

  const [entwurf, setEntwurf] = createStore<Entwurf>(geladen?.entwurf ?? leererEntwurf());
  const [phase, setPhase] = createSignal<Phase>(START);
  const [vertiefung, setVertiefung] = createSignal<readonly QuestionId[]>(geladen?.vertiefung ?? []);
  const [sprache, setSprache] = createSignal<UiSprache>(geladen?.sprache ?? browserSprache(navigator.languages ?? []));
  const [theme, setTheme] = createSignal<Theme>(geladen?.theme ?? 'system');
  const [merken, setMerken] = createSignal(geladen !== undefined);
  const [gespeichertAm, setGespeichertAm] = createSignal(geladen?.gespeichertAm ?? '');
  const [fehler, setFehler] = createSignal<readonly Fehler[]>([]);
  const [ansage, setAnsage] = createSignal('');
  /** Gespeicherte Phase zum Fortsetzen (nur beim Start angeboten). */
  const fortsetzbar = geladen && geladen.phase.art !== 'start' ? geladen.phase : undefined;

  const antworten = createMemo(() => zuAntworten(entwurf));
  const ergebnis: Accessor<CheckResult> = createMemo(() => check(antworten(), stichtag));
  const plzTreffer: Accessor<OrtsEbene[]> = createMemo(() => gemeindenFuerPlz(regeln, entwurf.plz.trim()));
  const frage = createMemo(() => aktuelleFrage(phase(), vertiefung()));

  const es = (): Sprache => engineSprache(sprache());
  const t = (key: UiKey, params?: Readonly<Record<string, string | number>>) => uebersetze(sprache(), key, params);
  const fmt = (m: Message) => formatiere(es(), m);

  /**
   * Was gespeichert würde – nur wenn „merken“ an ist, sonst undefined.
   * Liest alles reaktiv (auch tief im Entwurf), damit ein Effekt darauf hören kann.
   */
  const zuSpeichern = createMemo((): Omit<Gespeichert, 'gespeichertAm'> | undefined => {
    if (!merken()) return undefined;
    deep(entwurf);
    return {
      version: 1,
      sprache: sprache(),
      theme: theme(),
      entwurf: snapshot(entwurf) as Entwurf,
      phase: phase(),
      vertiefung: vertiefung(),
    };
  });

  /** Schreibt in den Speicher (aufgerufen vom Effekt in der App). */
  function sichern(d: Omit<Gespeichert, 'gespeichertAm'> | undefined): void {
    if (!d || !ablage) return;
    speichere(ablage, { ...d, gespeichertAm: new Date().toISOString() });
  }

  function geheZu(p: Phase): void {
    setFehler([]);
    setPhase(p);
  }

  const aktionen = {
    /** Formular ändern (Draft-Setter von Solid 2). */
    aendere(f: (e: Entwurf) => void): void {
      setEntwurf(f);
      setFehler([]);
    },
    setPlz(roh: string): void {
      const plz = roh.replace(/\D/g, '').slice(0, 5);
      setEntwurf((e) => {
        if (e.plz !== plz) e.gemeindeId = '';
        e.plz = plz;
      });
    },
    setKinderAnzahl(n: number): void {
      const ziel = Math.max(0, Math.min(MAX_KINDER, n));
      setEntwurf((e) => {
        while (e.kinder.length < ziel) e.kinder.push(leeresKind());
        e.kinder.splice(ziel);
      });
    },
    starten(): void {
      geheZu({ art: 'basis', index: 0 });
    },
    fortsetzen(): void {
      if (!fortsetzbar) return;
      const v = vertiefung();
      if (fortsetzbar.art === 'basis' && fortsetzbar.index >= BASISFRAGEN.length) geheZu({ art: 'ueberblick' });
      else if (fortsetzbar.art === 'vertiefung' && fortsetzbar.index >= v.length) geheZu({ art: 'ergebnis' });
      else geheZu(fortsetzbar);
    },
    /** Prüft die aktuelle Frage und geht weiter. Gibt Fehler zurück. */
    weiter(): readonly Fehler[] {
      const id = frage();
      if (id) {
        const liste = validiere(id, entwurf, { plzTreffer: plzTreffer().length });
        if (liste.length > 0) {
          setFehler(liste);
          return liste;
        }
        if (id === 'plz' && plzTreffer().length === 0) {
          setEntwurf((e) => void (e.gemeindeId = 'unbekannt'));
          flush(); // Ergebnis soll die Änderung schon sehen
        }
      }
      const p = phase();
      // Vertiefungsfragen werden beim Verlassen des Überblicks festgelegt.
      const liste = p.art === 'basis' || p.art === 'ueberblick' ? zusatzfragen(ergebnis()) : vertiefung();
      if (p.art === 'basis' || p.art === 'ueberblick') setVertiefung(liste);
      geheZu(weiter(p, liste));
      return [];
    },
    ueberspringen(): void {
      geheZu(weiter(phase(), vertiefung()));
    },
    zurueck(): void {
      geheZu(zurueck(phase(), vertiefung()));
    },
    zumStart(): void {
      geheZu(START);
    },
    zumErgebnis(): void {
      geheZu({ art: 'ergebnis' });
    },
    aendern(): void {
      geheZu({ art: 'basis', index: 0 });
    },
    neu(): void {
      setEntwurf(() => leererEntwurf());
      setVertiefung([]);
      geheZu(START);
    },
    setSprache,
    setTheme,
    setMerken(an: boolean): void {
      setMerken(an);
      if (!an && ablage) {
        loesche(ablage);
        setGespeichertAm('');
      }
    },
    loeschen(): void {
      if (ablage) loesche(ablage);
      setMerken(false);
      setGespeichertAm('');
    },
    ansagen(text: string): void {
      // Leeren und neu setzen, damit Screenreader gleiche Texte erneut vorlesen.
      setAnsage('');
      queueMicrotask(() => setAnsage(text));
    },
  };

  return {
    stichtag,
    regeln,
    entwurf,
    phase,
    vertiefung,
    sprache,
    theme,
    merken,
    gespeichertAm,
    fehler,
    ansage,
    fortsetzbar,
    antworten,
    ergebnis,
    plzTreffer,
    frage,
    es,
    t,
    fmt,
    dir: () => SPRACH_INFO[sprache()].dir,
    /** Übersetzter Fehlertext für ein Feld (oder undefined). */
    fehlerText: (feld: string): string | undefined => {
      const f = fehler().find((x) => x.feld === feld);
      return f ? t(f.key) : undefined;
    },
    zuSpeichern,
    sichern,
    aktionen,
  };
}

export type AppZustand = ReturnType<typeof erzeugeAppZustand>;

/** Kontext ohne Standardwert: ohne Provider wirft Solid einen Fehler. */
export const AppKontext = createContext<AppZustand>();
