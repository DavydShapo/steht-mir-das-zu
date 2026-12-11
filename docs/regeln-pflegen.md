# Regeln pflegen

Beträge und Grenzen ändern sich jedes Jahr. So bleiben die Regeln nachvollziehbar:

1. **Neues Jahr = neuer Ordner.** `packages/engine/src/rules/2027/` anlegen (Kopie von 2026), Werte ändern, in `rules/registry.ts` in `ALLE_REGELWERKE` eintragen. Alte Regelwerke nie ändern – damit alte Ergebnisse erklärbar bleiben.
2. **Jeder Wert hat eine Quelle.** Werte sind `{ wert, quelle }`. Die Quelle steht in `quellen.ts` mit Link, `gueltigAb` und `geprueftAm`. `validateRuleSet` prüft das in den Tests.
3. **Ebenen:** Bund → Land → Kommune. Ortswerte (z. B. Mietenstufe, lokaler Antragslink) stehen in `orte.ts`; die spezifischere Ebene überschreibt.
4. **Nach jeder Änderung:** `npm run check`. Die Referenzfälle in `benefits/*.test.ts` müssen neu von Hand gerechnet werden.

## Stand und offene Prüfungen (Dezember 2026)

- Wohngeld 2027: Reform im Gesetzgebungsverfahren (Kabinett 6.7.2026, Koalitionseinigung 12.11.2026, noch nicht beschlossen). Die reguläre Erhöhung zum 1.1.2027 soll ausfallen, Mietenstufen werden neu zugeordnet. Sobald verkündet: Ordner `2027/` anlegen.
- **Abgleich mit offiziellen Rechnern** (Wohngeldrechner des Bundes, KiZ-Lotse) steht noch aus: `www.bmwsb.bund.de` und `www.arbeitsagentur.de` sind aus der Cloud-Umgebung gesperrt. Bis dahin gilt:
  - Die Koeffizienten der Anlage 2 WoGG (Stand 1.1.2025) sind gegen zwei unabhängige Gesetzestexte (buzer.de, dejure.org) geprüft.
  - `referenzen.test.ts` rechnet veröffentlichte Beispiele exakt nach: Berliner Mieterverein, Infoblatt 6001/25 (Wohngeld 263 €, mit den dort verwendeten Koeffizienten von 2023), und Merkblatt Kinderzuschlag der Familienkasse (Beispiele 2.2/1 und 2.2/2, Regelsätze 2020). Damit sind Rechenweg und Rundung bestätigt, nicht aber die aktuellen Beträge.
  - Die Referenzfälle A–E in `benefits/wohngeld.test.ts` (290 / 722 / 407 / 361 / 122 €) sind Handrechnungen nach Anlage 3 WoGG. Bitte im offiziellen Rechner nachrechnen und hier eintragen.
- Links zu Antragsstellen (`guidance.ts`) sind nicht automatisch geprüft.
- PLZ-Bereiche in `orte.ts` sind Näherungen für die Kernstädte; die App lässt den Ort immer bestätigen.
- Vereinfachungen (bewusst, im Ergebnis als Annahme sichtbar): Netto-Schätzung, Heizkosten-Schätzung, Angemessenheit der Miete, Grundsicherung im Alter ohne Grundrenten-Freibetrag, Abzüge nach § 16 WoGG je Einkommensart, kein Lastenzuschuss, keine Vermögensprüfung beim Wohngeld.

## Offene Punkte aus dem Review vor dem ersten PR

Behoben: Vorrangprüfung (Vermögen, Geringverdiener mit Freibeträgen, Studium, Eigentum, laufender Bezug), KiZ-Minderung nach Einkommensart, Annahmen als Einschätzung, Netto-Spanne im Übergangsbereich, Lohnsteuer-Schwelle beim Wohngeld, KV/PV auf Renten, Grundsicherung im Alter mit eigenem Namen und Antragsort, Kinder ab 25, Kindeseinkommen gedeckelt, strenge CSP, „Keine Angabe“ bei freiwilligen Fragen, Datumsformat.

Noch offen:
- Vermögensgrenzen als Regelwerte (SGB II, KiZ, Wohngeld getrennt) statt einer groben Ja/Nein-Frage.
- § 17 WoGG: Schwerbehinderten-Freibetrag auch für Kinder, Nr. 4 (Erwerbseinkommen von Kindern), Elterngeld-Freibetrag, § 17a WoGG (Grundrente) – derzeit nur als Annahme sichtbar.
- Lohnsteuer-Schwelle (1.350 €) ist eine Näherung für Steuerklasse I.
- Wohnkostenanteile KiZ mit Nachkommastellen aus dem Merkblatt der Familienkasse übernehmen.
- Quellen einzeln gegen die Live-Seiten prüfen und `geprueftAm` je Quelle pflegen (derzeit pauschal).
- axe-Prüfung auch für Überblick und Vertiefungsseiten; Übersetzungen tr, ar, ru, es, fr.
