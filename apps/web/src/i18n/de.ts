/**
 * Deutsche UI-Texte (Quelle der Wahrheit). Einfache Sprache, Du-Form.
 * Platzhalter: {name}. Texte zu Leistungen, Gründen usw. kommen aus der Engine.
 */
export const de = {
  'auswahl.keineAngabe': 'Keine Angabe',
  'app.titel': 'Steht mir das zu?',
  'app.untertitel': 'Sozialleistungen einfach prüfen',
  'app.skip': 'Zum Inhalt springen',
  'app.hauptnavigation': 'Einstellungen',

  'sprache.label': 'Sprache',
  'theme.label': 'Darstellung',
  'theme.system': 'Automatisch',
  'theme.hell': 'Hell',
  'theme.dunkel': 'Dunkel',

  'start.titel': 'Könnte dir Geld vom Staat zustehen?',
  'start.text':
    'Beantworte ein paar einfache Fragen. Danach siehst du, welche Hilfen für dich in Frage kommen – und wie du sie beantragst.',
  'start.punkt.dauer': 'Dauert etwa 5 Minuten',
  'start.punkt.privat': 'Deine Angaben bleiben auf deinem Gerät. Nichts wird gesendet.',
  'start.punkt.kostenlos': 'Kostenlos und ohne Anmeldung',
  'start.leistungen': 'Diese Hilfen prüfen wir',
  'start.los': 'Los geht’s',
  'start.fortsetzen': 'Weitermachen, wo ich war',
  'start.gespeichert': 'Auf diesem Gerät sind Angaben von dir gespeichert (zuletzt am {datum}).',
  'start.hinweis': 'Das Ergebnis ist eine Einschätzung, keine Rechtsberatung.',

  'nav.weiter': 'Weiter',
  'nav.zurueck': 'Zurück',
  'nav.ueberspringen': 'Überspringen',
  'nav.auswerten': 'Auswerten',
  'nav.zumErgebnis': 'Zum Ergebnis',
  'nav.schritte': 'Schritte',

  'fortschritt.frage': 'Frage {n} von {gesamt}',
  'fortschritt.genauer': 'Zusatzfrage {n} von {gesamt}',
  'phase.fragen': 'Fragen',
  'phase.ueberblick': 'Überblick',
  'phase.genauer': 'Genauer',
  'phase.ergebnis': 'Ergebnis',
  'phase.erledigt': 'erledigt',
  'phase.aktuell': 'aktueller Schritt',

  'feld.pflicht': 'Pflichtangabe',
  'feld.optional': 'freiwillig',
  'feld.euro': 'in Euro pro Monat',
  'feld.euroZeichen': '€',
  'feld.jahre': 'Jahre',

  'fehler.titel': 'Bitte prüfe diese Angaben:',
  'fehler.auswahl': 'Bitte wähle eine Antwort.',
  'fehler.zahl': 'Bitte gib einen Betrag ein, zum Beispiel 450 oder 450,50.',
  'fehler.betragPflicht': 'Bitte gib einen Betrag ein. Wenn es keinen gibt: 0.',
  'fehler.plz': 'Die Postleitzahl hat 5 Ziffern, zum Beispiel 10115.',
  'fehler.alterErwachsen': 'Bitte gib ein Alter zwischen 15 und 120 ein.',
  'fehler.alterKind': 'Bitte gib ein Alter zwischen 0 und 30 ein.',
  'fehler.ort': 'Bitte bestätige deinen Ort.',

  'antwort.ja': 'Ja',
  'antwort.nein': 'Nein',

  'person.du': 'Du',
  'person.partner': 'Partner/in',
  'kind.n': '{n}. Kind',

  'frage.plz.titel': 'Wo wohnst du?',
  'frage.plz.label': 'Postleitzahl',
  'frage.plz.hilfe': '5 Ziffern. Wir brauchen sie, weil die Mieten je nach Ort verschieden hoch sind.',
  'frage.plz.bestaetigen': 'Gehört {plz} zu {ort}?',
  'frage.plz.ja': 'Ja, {ort}',
  'frage.plz.nein': 'Nein, anderer Ort',
  'frage.plz.mehrere': 'Zu welchem Ort gehört {plz}?',
  'frage.plz.keiner': 'Keiner davon',
  'frage.plz.unbekannt':
    'Diesen Ort haben wir noch nicht in unseren Daten. Kein Problem – wir fragen später etwas genauer nach.',

  'frage.haushalt.titel': 'Lebst du allein oder mit Partner/in?',
  'frage.haushalt.hilfe':
    'Gemeint ist, wer mit dir zusammen wohnt und das Geld teilt: Ehe, Lebenspartnerschaft oder feste Beziehung. Nach Kindern fragen wir gleich.',
  'frage.haushalt.allein': 'Allein',
  'frage.haushalt.alleinHilfe': 'ohne Partner/in',
  'frage.haushalt.paar': 'Mit Partner/in',
  'frage.haushalt.paarHilfe': 'verheiratet oder als Paar zusammen',

  'frage.alter.titel': 'Wie alt bist du?',
  'frage.alter.titelPaar': 'Wie alt seid ihr?',
  'frage.alter.label': 'Alter von: {person}',
  'frage.alter.hilfe': 'In Jahren.',

  'frage.kinder.titel': 'Leben Kinder bei dir?',
  'frage.kinder.hilfe': 'Zähle alle Kinder, die bei dir wohnen – auch erwachsene Kinder unter 25.',
  'frage.kinder.anzahl': 'Anzahl Kinder',
  'frage.kinder.weniger': 'Ein Kind weniger',
  'frage.kinder.mehr': 'Ein Kind mehr',
  'frage.kinder.alter': 'Alter vom {n}. Kind',

  'frage.wohnform.titel': 'Wie wohnst du?',
  'frage.wohnform.miete': 'Zur Miete',
  'frage.wohnform.mieteHilfe': 'auch Untermiete',
  'frage.wohnform.eigentum': 'Im eigenen Zuhause',
  'frage.wohnform.eigentumHilfe': 'eigene Wohnung oder eigenes Haus',
  'frage.wohnform.sonstiges': 'Anders',
  'frage.wohnform.sonstigesHilfe': 'z. B. bei den Eltern, im Wohnheim, ohne Wohnung',

  'frage.kaltmiete.titel': 'Wie hoch ist deine Miete?',
  'frage.kaltmiete.titelEigentum': 'Wie hoch sind deine Wohnkosten?',
  'frage.kaltmiete.titelSonstiges': 'Zahlst du etwas fürs Wohnen?',
  'frage.kaltmiete.label': 'Miete ohne Heizung',
  'frage.kaltmiete.labelEigentum': 'Wohnkosten ohne Heizung',
  'frage.kaltmiete.hilfe':
    'Kaltmiete plus Nebenkosten wie Wasser und Müll – aber ohne Heizung und ohne Strom. Steht in deinem Mietvertrag.',
  'frage.kaltmiete.hilfeEigentum': 'Zinsen für den Kredit und Nebenkosten wie Wasser und Müll – ohne Heizung.',
  'frage.kaltmiete.hilfeSonstiges': 'Wenn du nichts zahlst, lass das Feld leer.',

  'frage.einkommen.titel': 'Wie viel Geld kommt jeden Monat rein?',
  'frage.einkommen.hilfe': 'Trag nur ein, was es gibt. Leere Felder zählen als 0 €. Kindergeld bitte nicht mitzählen.',
  'einkommen.brutto': 'Lohn aus Arbeit (brutto)',
  'einkommen.bruttoHilfe': 'Vor Abzügen, auch Minijob. Steht oben auf der Lohnabrechnung.',
  'einkommen.rente': 'Rente (brutto)',
  'einkommen.lohnersatz': 'Arbeitslosengeld, Elterngeld oder Krankengeld',
  'einkommen.sonstiges': 'Sonstiges Geld',
  'einkommen.sonstigesHilfe': 'Zum Beispiel Unterhalt für dich selbst.',

  'frage.ausbildung.titel': 'Gehst du zur Schule, machst du eine Ausbildung oder studierst du?',
  'frage.ausbildung.titelPaar': 'Geht jemand von euch zur Schule, macht eine Ausbildung oder studiert?',
  'frage.ausbildung.keine': 'Nein',
  'frage.ausbildung.schule': 'Schule',
  'frage.ausbildung.ausbildung': 'Ausbildung',
  'frage.ausbildung.studium': 'Studium',

  'frage.bezug.titel': 'Bekommst du schon Grundsicherungsgeld, Bürgergeld oder Sozialhilfe?',
  'frage.bezug.hilfe': 'Auch Grundsicherung im Alter zählt dazu.',

  'frage.mietstufe.titel': 'Kennst du die Mietenstufe deines Ortes?',
  'frage.mietstufe.hilfe':
    'Die Mietenstufe (1 bis 7) zeigt, wie teuer Wohnen in deinem Ort ist. Deine Wohngeldstelle kennt sie. Wenn du sie nicht weißt, rechnen wir alle Stufen durch.',
  'frage.mietstufe.stufe': 'Stufe {n}',
  'frage.mietstufe.weissNicht': 'Weiß ich nicht',

  'frage.heizkosten.titel': 'Wie viel zahlst du für die Heizung?',
  'frage.heizkosten.label': 'Heizkosten',
  'frage.heizkosten.hilfe': 'Der Abschlag für Heizung und warmes Wasser. Steht in der Nebenkostenabrechnung.',

  'frage.netto.titel': 'Wie viel Lohn wird ausgezahlt?',
  'frage.netto.label': 'Lohn netto von: {person}',
  'frage.netto.hilfe': 'Steht unten auf der Lohnabrechnung, oft als „Auszahlungsbetrag“.',

  'frage.unterhalt.titel': 'Bekommen deine Kinder Unterhalt oder Unterhaltsvorschuss?',
  'frage.unterhalt.hilfe': 'Betrag pro Monat. Wenn es nichts gibt: 0.',
  'frage.unterhalt.label': 'Unterhalt für das {n}. Kind',

  'frage.betreuung.titel': 'Was machen deine Kinder gerade?',
  'frage.betreuung.kita': 'Kita, Krippe oder Tagesmutter',
  'frage.betreuung.schule': 'Schule',
  'frage.betreuung.ausbildung': 'Ausbildung oder Studium',
  'frage.betreuung.keine': 'Nichts davon',

  'frage.schwerbehinderung.titel': 'Hat jemand eine Schwerbehinderung oder einen Pflegegrad?',
  'frage.schwerbehinderung.hilfe':
    'Gemeint ist: Grad der Behinderung 100 – oder ein Pflegegrad, und die Person wird zu Hause gepflegt.',
  'frage.schwerbehinderung.person': 'Trifft das zu auf: {person}?',

  'frage.vermoegen.titel': 'Habt ihr viel Erspartes?',
  'frage.vermoegen.hilfe':
    'Zum Beispiel ein großes Sparkonto, Aktien oder ein zweites Haus. Ein normales Auto und kleine Rücklagen zählen meist nicht.',
  'frage.vermoegen.ja': 'Ja, eher viel',
  'frage.vermoegen.nein': 'Nein',

  'zwischen.titel': 'Ein erster Überblick',
  'zwischen.text': 'So sieht es nach deinen Angaben aus. Mit ein paar Zusatzfragen wird das Ergebnis genauer.',
  'zwischen.textFertig': 'So sieht es nach deinen Angaben aus. Wir haben alles, was wir brauchen.',
  'zwischen.genauer': 'Genauer machen ({anzahl} Fragen)',
  'zwischen.direkt': 'Direkt zum Ergebnis',

  'ergebnis.titel': 'Dein Ergebnis',
  'ergebnis.intro':
    'Diese Hilfen könnten dir zustehen. Ob du sie bekommst, entscheidet die zuständige Stelle. Darum gilt: Im Zweifel beantragen.',
  'ergebnis.disclaimerTitel': 'Keine Rechtsberatung, keine Garantie',
  'ergebnis.disclaimer':
    'Das ist eine Einschätzung auf Basis deiner Angaben. Nur die Behörde kann sicher sagen, ob und wie viel du bekommst. Ein Antrag kostet nichts – bitte beantrage, wenn etwas „wahrscheinlich“ oder „möglich“ ist.',
  'ergebnis.leistungen': 'Hilfen im Überblick',
  'ergebnis.ansage': 'Dein Ergebnis ist da.',

  'regeln.titel': 'Regelstand',
  'regeln.gueltig': 'Gültig vom {ab} bis {bis}',
  'regeln.stand': 'Zuletzt geprüft am {datum}',
  'regeln.stichtag': 'Berechnet für den {datum}',
  'ort.label': 'Ort',
  'ort.unbekannt': 'nicht bekannt',
  'ort.mietstufe': 'Mietenstufe {stufe}',
  'ort.mietstufeManuell': 'Mietenstufe {stufe} (deine Angabe)',

  'status.wahrscheinlich.text': 'Könnte dir gut zustehen – bitte beantragen.',
  'status.moeglich.text': 'Könnte dir zustehen – am besten beantragen.',
  'status.eher_nicht.text': 'Nach deinen Angaben eher nicht. Wenn sich etwas ändert, prüf es neu.',
  'status.unklar.text': 'Dafür fehlen noch Angaben.',

  'leistung.deutsch': 'Auf Deutsch',
  'betrag.label': 'Geschätzt',
  'betrag.etwa': 'etwa {betrag} im Monat',
  'betrag.bisZu': 'bis zu {betrag} im Monat',
  'einschaetzung.label': 'Einschätzung',
  'einschaetzung.text': 'Hier gibt es Spielraum bei der Auslegung. Deshalb sagen wir höchstens „möglich“.',
  'einschaetzung.textNicht': 'Hier gibt es Spielraum bei der Auslegung. Lass dich im Zweifel beraten.',

  'abschnitt.gruende': 'Warum?',
  'abschnitt.annahmen': 'Davon sind wir ausgegangen',
  'abschnitt.wechselwirkungen': 'Zusammenspiel mit anderen Hilfen',
  'abschnitt.quellen': 'Quellen',
  'abschnitt.antrag': 'So beantragst du es',
  'abschnitt.details': 'Begründung und Quellen',

  'quelle.gueltigAb': 'gültig ab {datum}',
  'quelle.geprueft': 'geprüft am {datum}',
  'link.extern': '(öffnet eine neue Seite)',

  'antrag.wo': 'Wo?',
  'antrag.link': 'Zur Antragsstelle',
  'antrag.linkOrt': 'Zur Antragsstelle in {ort}',
  'antrag.unterlagen': 'Diese Unterlagen brauchst du',
  'antrag.unterlagenHinweis': 'Hake ab, was du schon hast.',
  'antrag.frist': 'Wichtig',
  'antrag.formlosKopieren': 'Text kopieren',
  'antrag.formlosKopiert': 'Text kopiert.',
  'antrag.formlosFehler': 'Kopieren ging nicht. Markiere den Text und kopiere ihn selbst.',
  'antrag.formlosDeutsch': 'Der Text ist auf Deutsch, weil die Behörde ihn so braucht.',
  'antrag.formlosFeld': 'Text für den formlosen Antrag',

  'aktionen.titel': 'Ergebnis behalten',
  'aktionen.drucken': 'Drucken oder als PDF',
  'aktionen.text': 'Als Text speichern',
  'aktionen.json': 'Als Datei speichern (JSON)',
  'aktionen.aendern': 'Angaben ändern',
  'aktionen.neu': 'Neu beginnen',
  'aktionen.dateiname': 'steht-mir-das-zu',

  'speicher.titel': 'Deine Daten',
  'speicher.merken': 'Auf diesem Gerät merken',
  'speicher.merkenHilfe':
    'Nur wenn du das anhakst, speichern wir deine Angaben in diesem Browser – damit du später weitermachen kannst. Nichts wird gesendet.',
  'speicher.loeschen': 'Gespeicherte Daten löschen',
  'speicher.geloescht': 'Gespeicherte Daten wurden gelöscht.',
  'speicher.aktiv': 'Deine Angaben sind auf diesem Gerät gespeichert.',

  'footer.privat': 'Alles läuft in deinem Browser. Es werden keine Daten gesendet.',
  'footer.beratung': 'Keine Rechtsberatung. Bei Fragen helfen Sozialberatungsstellen, z. B. von Caritas, Diakonie oder der Verbraucherzentrale.',
  'footer.lizenz': 'Freie Software (AGPL-3.0)',

  'ansage.schritt': '{titel} – {fortschritt}',

  'export.titel': 'Steht mir das zu? – Mein Ergebnis',
  'export.erstellt': 'Erstellt am {datum}',
  'export.status': 'Einschätzung',
} as const;

export type UiKey = keyof typeof de;
