/**
 * Deutsche Texte der Engine. Einfache Sprache, Du-Form.
 * Platzhalter: {name}, {name:euro} (Betrag), {name:leistung} (Name einer Leistung).
 */
export const de = {
  // Leistungen – deutsche Namen werden in jeder Sprache zusätzlich gezeigt.
  'leistung.wohngeld.name': 'Wohngeld',
  'leistung.wohngeld.kurz': 'Zuschuss zur Miete',
  'leistung.kinderzuschlag.name': 'Kinderzuschlag',
  'leistung.kinderzuschlag.kurz': 'Geld für Familien mit kleinem Einkommen, zusätzlich zum Kindergeld',
  'leistung.bildung_teilhabe.name': 'Bildungs- und Teilhabepaket',
  'leistung.bildung_teilhabe.kurz': 'Geld für Schulsachen, Mittagessen, Ausflüge, Sport und Musik',
  'leistung.grundsicherung.name': 'Grundsicherungsgeld',
  'leistung.grundsicherung.kurz': 'Geld zum Leben, wenn Einkommen und andere Hilfen nicht reichen (früher Bürgergeld)',
  'leistung.grundsicherung.alter.name': 'Grundsicherung im Alter',

  'status.wahrscheinlich': 'Wahrscheinlich',
  'status.moeglich': 'Möglich',
  'status.eher_nicht': 'Eher nicht',
  'status.unklar': 'Noch unklar',

  'regeln.hinweis.grundsicherungsgeld': 'Seit 1. Juli 2026 heißt das Bürgergeld „Grundsicherungsgeld“.',
  'regeln.hinweis.wohngeld2027':
    'Für 2027 plant die Bundesregierung Änderungen beim Wohngeld. Das Gesetz ist noch nicht beschlossen. Wir rechnen mit den Werten von 2026.',
  'regeln.hinweis.veraltet': 'Unsere Regeln gelten nur bis {bis:datum}. Neuere Werte fehlen noch – das Ergebnis kann abweichen.',
  'regeln.hinweis.zuFrueh': 'Unsere Regeln gelten erst ab {ab:datum}.',

  'grund.angabenFehlen': 'Dafür fehlen noch Angaben.',
  'grund.vermoegen': 'Du hast angegeben, dass dein Vermögen über den Freigrenzen liegt. Dann gibt es diese Leistung meist nicht.',

  'wohngeld.eigentum':
    'Für Eigentum gibt es den Lastenzuschuss. Den rechnen wir noch nicht aus. Frag bei deiner Wohngeldstelle nach.',
  'wohngeld.wohnformSonstiges': 'Für deine Wohnsituation können wir Wohngeld noch nicht einschätzen.',
  'wohngeld.ausbildungAusschluss':
    'Wer studiert oder eine Ausbildung macht, die mit BAföG oder Berufsausbildungsbeihilfe gefördert werden kann, bekommt meist kein Wohngeld. Es gibt Ausnahmen.',
  'wohngeld.rechnung':
    'Wir rechnen mit {personen} Person(en), Mietenstufe {stufe}, einer anrechenbaren Miete von {miete:euro} und einem anrechenbaren Einkommen von {einkommen:euro} im Monat.',
  'wohngeld.ueberHoechstbetrag': 'Deine Miete liegt über der Obergrenze. Es zählen höchstens {hoechstbetrag:euro}.',
  'wohngeld.freibetraege': 'Freibeträge senken dein anrechenbares Einkommen um {betrag:euro} im Jahr.',
  'wohngeld.zuViel': 'Dein Einkommen ist für Wohngeld wahrscheinlich zu hoch (unter {grenze:euro} im Monat wird nichts gezahlt).',
  'wohngeld.anspruch': 'Dein Einkommen liegt unter der Grenze. Wohngeld: etwa {betrag:spanne} im Monat.',
  'wohngeld.knapp': 'Du liegst knapp an der Grenze. Wohngeld: etwa {betrag:spanne} im Monat.',
  'wohngeld.abhaengigVonMietstufe':
    'Das hängt von der Mietenstufe deines Ortes ab: etwa {betrag:spanne} im Monat.',

  'kiz.keineKinder': 'Kinderzuschlag gibt es nur für Kinder im Haushalt.',
  'kiz.keineKindergeldKinder': 'Kinderzuschlag gibt es nur für Kinder unter 25, für die du Kindergeld bekommst.',
  'kiz.mindesteinkommen':
    'Für Kinderzuschlag braucht ihr mindestens {mindest:euro} Einkommen brutto im Monat. Angegeben sind {brutto:euro}.',
  'kiz.rechnung': 'Euer Bedarf als Eltern: etwa {bedarf:euro}. Euer anrechenbares Einkommen: etwa {einkommen:euro} im Monat.',
  'kiz.einkommenZuHoch': 'Euer Einkommen ist für den Kinderzuschlag wahrscheinlich zu hoch.',
  'kiz.anspruch': 'Kinderzuschlag für {kinder} Kind(er): etwa {betrag:spanne} im Monat.',

  'gs.rechnung': 'Euer Bedarf zum Leben inklusive Warmmiete: etwa {bedarf:euro}. Euer Einkommen (mit Kindergeld, falls ihr Kinder habt): etwa {einkommen:euro} im Monat.',
  'gs.einkommenReicht': 'Euer Einkommen deckt den Bedarf wahrscheinlich.',
  'gs.luecke': 'Es fehlen etwa {betrag:spanne} im Monat.',
  'gs.lueckeOhneVorrang': 'Ohne Wohngeld und Kinderzuschlag würden etwa {betrag:spanne} im Monat fehlen.',
  'gs.bereitsBezug': 'Du bekommst diese Leistung schon.',

  'annahme.mietstufeUnbekannt':
    'Wir kennen die Mietenstufe deines Ortes nicht und haben alle Stufen durchgerechnet. Deine Wohngeldstelle kennt sie.',
  'annahme.heizkostenGeschaetzt': 'Heizkosten fehlen. Wir haben mit {betrag:euro} im Monat gerechnet.',
  'annahme.kindergeldVolljaehrig': 'Wir nehmen an, dass du für deine volljährigen Kinder Kindergeld bekommst.',
  'annahme.nettoGeschaetzt': 'Dein Netto-Lohn fehlt. Wir haben ihn aus dem Brutto geschätzt.',
  'annahme.grundsicherungAlterVereinfacht':
    'Für Menschen im Rentenalter rechnen wir vereinfacht. Freibeträge für Renten mit Grundrentenzeiten sind nicht berücksichtigt.',
  'annahme.mieteAngemessen':
    'Wir nehmen an, dass deine Miete als „angemessen“ gilt. Die Grenze legt jede Stadt oder jeder Kreis selbst fest.',

  'matrix.wohngeld.kinderzuschlag': 'Wohngeld und Kinderzuschlag kann man zusammen bekommen.',
  'matrix.wohngeld.grundsicherung':
    'Wohngeld geht vor Grundsicherung, wenn es zusammen mit dem Einkommen reicht. Beides gleichzeitig gibt es nicht.',
  'matrix.kinderzuschlag.grundsicherung':
    'Kinderzuschlag gibt es nur, wenn ihr damit (und mit Wohngeld) ohne Grundsicherung auskommt.',
  'matrix.basisBuT':
    'Bildung und Teilhabe bekommt, wer Grundsicherung, Kinderzuschlag oder Wohngeld bekommt.',

  'ww.vorrangReicht':
    'Mit Wohngeld und/oder Kinderzuschlag reicht euer Geld wahrscheinlich. Diese gehen vor, deshalb eher keine Grundsicherung.',
  'ww.vorrangReichtBeiBezug':
    'Mit Wohngeld und/oder Kinderzuschlag würde euer Geld wahrscheinlich reichen. Das Jobcenter oder Sozialamt kann dich bitten, diese zu beantragen.',
  'ww.verhindertGrundsicherung': 'Zusammen mit deinem Einkommen reicht das wahrscheinlich – du brauchst dann keine Grundsicherung.',
  'ww.erweiterterZugang':
    'Es fehlen höchstens {grenze:euro}. Dann darfst du wählen: Kinderzuschlag (und Wohngeld) oder Grundsicherung.',
  'ww.wahlrecht': 'Hier hast du wahrscheinlich die Wahl. Lass dich beraten, was für dich besser ist.',
  'ww.grundsicherungStattWohngeld':
    'Auch mit dieser Leistung reicht euer Geld wahrscheinlich nicht. Dann kommt Grundsicherung in Frage – die Miete ist dort schon drin.',
  'ww.kizReichtNicht': 'Auch mit Kinderzuschlag und Wohngeld reicht euer Geld wahrscheinlich nicht. Dann kommt Grundsicherung in Frage.',
  'ww.vorrangReichtNicht': 'Auch mit Wohngeld und Kinderzuschlag fehlen noch etwa {rest:euro} im Monat.',
  'ww.knapp': 'Es ist knapp: Ob Wohngeld/Kinderzuschlag reichen oder Grundsicherung besser passt, hängt von genauen Zahlen ab. Beantrage am besten beides oder lass dich beraten.',

  'but.keineKinder': 'Bildung und Teilhabe gibt es für Kinder und junge Menschen unter 25.',
  'but.ueber': 'Wenn du {basis:leistung} bekommst, kannst du auch Bildung und Teilhabe bekommen.',
  'but.basisUnklar': 'Das hängt davon ab, ob du andere Leistungen bekommst. Dafür fehlen noch Angaben.',
  'but.nurBuT':
    'Einschätzung: Euer Einkommen reicht knapp für das Nötigste, aber nicht für Schulsachen, Ausflüge oder Mittagessen. Dann kann es Bildung und Teilhabe allein geben.',
  'but.keineBasis': 'Ohne Grundsicherung, Kinderzuschlag oder Wohngeld gibt es Bildung und Teilhabe meist nicht.',

  'ww.plausibilitaet': "Wohngeld hat eigene, höhere Grenzen beim Vermögen und schließt ein Studium nicht immer aus. Die Wohngeldstelle fragt aber, wie ihr euren Lebensunterhalt bestreitet.",
  'ww.bezugTrotzDeckung': "Du hast angegeben, dass du diese Leistung bekommst. Nach deinen Zahlen reicht euer Einkommen aber. Lass deinen Bescheid prüfen, z. B. bei einer Sozialberatung.",
  'ww.wohngeldUnklar': "Das hängt davon ab, wie viel Wohngeld oder Lastenzuschuss du bekommst. Das können wir noch nicht berechnen.",
  'ww.wahlrechtWohngeld': "Nach Abzug von Freibeträgen bleibt rechnerisch eine Lücke. Wohngeld kann trotzdem passen – die Wohngeldstelle prüft, ob ihr davon leben könnt. Du kannst auch Grundsicherung beantragen; lass dich beraten, was besser ist.",
  'gs.studium': "Wer studiert, bekommt meist kein Grundsicherungsgeld. Es gibt Ausnahmen, z. B. Mehrbedarfe.",
  'annahme.keineLohnsteuer': "Wir nehmen an, dass bei deinem Lohn keine Lohnsteuer anfällt (Steuerklasse I). Sonst wird das Wohngeld etwas niedriger.",
  'annahme.grundrente': "Hast du mindestens 33 Jahre Grundrentenzeiten, gibt es einen Freibetrag auf die Rente. Den haben wir nicht berücksichtigt – das Wohngeld kann dann höher sein.",
  'annahme.regelaltersgrenze': "Die Altersgrenze für die Rente liegt 2026 bei 66 Jahren und einigen Monaten. Ob Jobcenter oder Sozialamt zuständig ist, hängt vom Geburtsmonat ab.",
  'annahme.renteKvPv': "Von der Rente haben wir etwa {prozent} % für Kranken- und Pflegeversicherung abgezogen.",
  'annahme.kindUeber25': "Kinder ab 25 zählen bei der Grundsicherung nicht mehr zu eurer Bedarfsgemeinschaft. Sie können selbst Leistungen beantragen.",
  'annahme.volljaehrigSchule': "Wir nehmen an, dass dein volljähriges Kind noch zur Schule geht.",
  'leistung.grundsicherung.alter.kurz': "Geld zum Leben im Rentenalter, wenn Rente und andere Hilfen nicht reichen",
  'antrag.grundsicherung.alter.wo': "Sozialamt deiner Stadt oder deines Kreises. Auch die Rentenversicherung nimmt den Antrag an.",
  // Antrag: Wo, Unterlagen, Fristen
  'antrag.wohngeld.wo': 'Wohngeldstelle deiner Stadt, deiner Gemeinde oder deines Kreises. Viele Orte haben einen Online-Antrag.',
  'antrag.kinderzuschlag.wo': 'Familienkasse der Bundesagentur für Arbeit – am einfachsten online.',
  'antrag.bildung_teilhabe.wo':
    'Mit Grundsicherungsgeld: beim Jobcenter. Mit Kinderzuschlag oder Wohngeld: bei der Stelle für Bildung und Teilhabe deiner Stadt oder deines Kreises.',
  'antrag.grundsicherung.wo': 'Jobcenter deiner Stadt oder deines Kreises – auch online.',

  'frist.abAntragsmonat':
    'Geld gibt es meist erst ab dem Monat, in dem du den Antrag stellst. Stell ihn deshalb bald – zur Not erst formlos.',
  'frist.but':
    'Den Schulbedarf gibt es bei Kinderzuschlag oder Grundsicherung meist automatisch. Andere Leistungen (Ausflüge, Mittagessen, Nachhilfe) musst du extra beantragen.',

  'unterlage.ausweis': 'Ausweis oder Pass (mit Aufenthaltstitel, falls nötig)',
  'unterlage.mietvertrag': 'Mietvertrag und letzte Nebenkostenabrechnung',
  'unterlage.mietzahlung': 'Nachweis über die aktuelle Miete (z. B. Kontoauszug)',
  'unterlage.einkommen': 'Lohnabrechnungen der letzten Monate (bei Kinderzuschlag: der letzten 6 Monate)',
  'unterlage.rente': 'Rentenbescheid',
  'unterlage.weitereEinkommen': 'Bescheide über andere Einnahmen (Arbeitslosengeld, Elterngeld, Unterhalt, Unterhaltsvorschuss)',
  'unterlage.kindergeld': 'Kindergeld-Nummer oder Kindergeldbescheid',
  'unterlage.kontoauszuege': 'Kontoauszüge der letzten Monate',
  'unterlage.vermoegen': 'Nachweise über Erspartes',
  'unterlage.schule': 'Schulbescheinigung oder Kita-Vertrag',
  'unterlage.bescheid': 'Bescheid über Wohngeld, Kinderzuschlag oder Grundsicherungsgeld',

  'formlos.titel': 'Formloser Antrag',
  'formlos.erklaerung':
    'Ein formloser Antrag sichert dir den Antragsmonat. Schick ihn an die zuständige Stelle (Brief, E-Mail oder persönlich abgeben). Die Formulare kannst du danach nachreichen.',
  'formlos.text':
    'Antrag auf {leistung:leistung}\n\nSehr geehrte Damen und Herren,\n\nhiermit beantrage ich {leistung:leistung} ab sofort. Die nötigen Unterlagen und Formulare reiche ich nach. Bitte bestätigen Sie mir den Eingang dieses Antrags.\n\nMit freundlichen Grüßen\n\n[Vorname Nachname]\n[Adresse]\n[Geburtsdatum]\n[Datum, Unterschrift]',
} as const;

export type MessageKey = keyof typeof de;
