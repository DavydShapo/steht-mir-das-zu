# Regeln pflegen

Beträge und Grenzen ändern sich jedes Jahr. So bleiben die Regeln nachvollziehbar:

1. **Neues Jahr = neuer Ordner.** `packages/engine/src/rules/2027/` anlegen (Kopie von 2026), Werte ändern, in `rules/registry.ts` in `ALLE_REGELWERKE` eintragen. Alte Regelwerke nie ändern – damit alte Ergebnisse erklärbar bleiben.
2. **Jeder Wert hat eine Quelle.** Werte sind `{ wert, quelle }`. Die Quelle steht in `quellen.ts` mit Link, `gueltigAb` und `geprueftAm`. `validateRuleSet` prüft das in den Tests.
3. **Ebenen:** Bund → Land → Kommune. Ortswerte (z. B. Mietenstufe, lokaler Antragslink) stehen in `orte.ts`; die spezifischere Ebene überschreibt.
4. **Nach jeder Änderung:** `npm run check`. Die Referenzfälle in `benefits/*.test.ts` müssen neu von Hand gerechnet werden.

## Stand und offene Prüfungen (Dezember 2026)

- Wohngeld 2027: Reform im Gesetzgebungsverfahren (Kabinett 6.7.2026, Koalitionseinigung 12.11.2026, noch nicht beschlossen). Die reguläre Erhöhung zum 1.1.2027 soll ausfallen, Mietenstufen werden neu zugeordnet. Sobald verkündet: Ordner `2027/` anlegen.
- **Abgleich mit offiziellen Rechnern** (Wohngeldrechner des Bundes, KiZ-Lotse) steht noch aus – die Seiten waren aus der Entwicklungsumgebung nicht erreichbar. Referenzfälle A–E in `benefits/wohngeld.test.ts` bitte im offiziellen Rechner nachrechnen und die Ergebnisse hier eintragen.
- Links zu Antragsstellen (`guidance.ts`) sind nicht automatisch geprüft.
- PLZ-Bereiche in `orte.ts` sind Näherungen für die Kernstädte; die App lässt den Ort immer bestätigen.
- Vereinfachungen (bewusst, im Ergebnis als Annahme sichtbar): Netto-Schätzung, Heizkosten-Schätzung, Angemessenheit der Miete, Grundsicherung im Alter ohne Grundrenten-Freibetrag, Abzüge nach § 16 WoGG je Einkommensart, kein Lastenzuschuss, keine Vermögensprüfung beim Wohngeld.
