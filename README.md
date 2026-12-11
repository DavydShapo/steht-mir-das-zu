# Steht mir das zu?

Ein offener, kostenloser Check für Sozialleistungen in Deutschland. Du beantwortest ein paar einfache Fragen und siehst danach, welche Hilfen **dir zustehen könnten**, warum, und wo du sie beantragst.

- **Kein Konto, keine Datenübertragung.** Alles läuft im Browser. Speichern nur, wenn du „Auf diesem Gerät merken“ anhakst.
- **Nachvollziehbar statt KI.** Ein Regelwerk nach dem Gesetz. Jedes Ergebnis hat eine Begründung und Quellen mit „gültig ab“ und „geprüft am“.
- **Nie „sicher“.** Die App sagt nur „wahrscheinlich“, „möglich“, „eher nicht“ oder „noch unklar“. Entscheiden kann nur die Behörde.
- **Für alle.** Einfache Sprache, WCAG 2.2 AA, Tastatur und Screenreader, Hell/Dunkel, Deutsch und Englisch (weitere Sprachen inkl. Rechts-nach-links vorbereitet).

> Keine Rechtsberatung. Im Zweifel: beantragen oder bei einer Sozialberatung nachfragen.

## Was geprüft wird (Prototyp, Regelstand 2026)

| Leistung | Wie |
| --- | --- |
| Wohngeld | Formel nach § 19 WoGG mit Höchstbeträgen, Heizkosten- und Klimakomponente, Mietenstufen der 20 größten Städte |
| Kinderzuschlag | § 6a BKGG: Mindesteinkommen, Elternbedarf, 45 %-Minderung, Kindeseinkommen |
| Bildungs- und Teilhabepaket | über Grundsicherung, Kinderzuschlag oder Wohngeld; Einschätzung „nur BuT“ |
| Grundsicherungsgeld / Grundsicherung im Alter | nur so weit nötig für die Vorrangprüfung |

Die **Wechselwirkungen** stehen in einer Matrix (`packages/engine/src/interactions.ts`): Jede Leistung muss gegen jede andere eingetragen sein, sonst bricht der Build.

## Aufbau

```
packages/engine   Regelwerk + Auswertung. Reines TypeScript, null Abhängigkeiten,
                  keine Browser-/Node-APIs (per Typcheck und ESLint erzwungen).
                  Kann unverändert in eine native App kopiert werden.
apps/web          SolidJS 2.0 + Vite. Statische Seite, nur Darstellung.
docs/             Pflege der Regeln, offene Prüfungen.
```

Zweistufiger Ablauf: 9 Basisfragen → Ampel je Leistung → nur die Vertiefungsfragen, die das Ergebnis genauer machen → Ergebnis mit Antragshilfe (wo, Link, Unterlagen-Checkliste, Frist, formloser Antrag).

## Entwickeln

```bash
npm install
npm run dev -w @smdz/web      # App lokal starten
npm run check                 # Lint, Typcheck, Tests, Build
npm run e2e -w @smdz/web -- --trace off   # Playwright inkl. axe-Barrierefreiheit
```

## Tests

- **Je Leistung:** von Hand gerechnete Referenzfälle, Grenzfälle (Mindesteinkommen 599/600 €, Bagatellgrenze, Höchstbeträge, Minijob-Grenze …).
- **Wechselwirkungen:** Matrix vollständig und widerspruchsfrei; Szenarien für jeden Vorrang-Fall; Eigenschafts-Tests (fast-check) über tausende zufällige Haushalte – die Regeln dafür werden direkt aus der Matrix abgeleitet.
- **Einschätzungen (Best Guess):** Wo das Recht Spielraum lässt oder Daten fehlen, muss das Ergebnis als Einschätzung markiert sein, eine Quelle haben und darf nie stärker als „möglich“ sein.
- **Web:** Durchläufe, Tastatur, Speicher, RTL, axe (WCAG 2.2 AA) hell/dunkel/Englisch.

## Lizenz

[AGPL-3.0](LICENSE)
