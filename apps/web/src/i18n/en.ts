import type { UiKey } from './de.ts';

/** Englische UI-Texte. Der Typ erzwingt, dass jeder deutsche Schlüssel übersetzt ist. */
export const en: Record<UiKey, string> = {
  'auswahl.keineAngabe': 'Prefer not to say',
  'app.titel': 'Am I entitled to this?',
  'app.untertitel': 'Check social benefits in Germany, simply',
  'app.skip': 'Skip to content',
  'app.hauptnavigation': 'Settings',

  'sprache.label': 'Language',
  'theme.label': 'Appearance',
  'theme.system': 'Automatic',
  'theme.hell': 'Light',
  'theme.dunkel': 'Dark',

  'start.titel': 'Could you get money from the state?',
  'start.text':
    'Answer a few simple questions. Then you will see which kinds of support may be right for you – and how to apply.',
  'start.punkt.dauer': 'Takes about 5 minutes',
  'start.punkt.privat': 'Your answers stay on your device. Nothing is sent.',
  'start.punkt.kostenlos': 'Free and without sign-up',
  'start.leistungen': 'We check these benefits',
  'start.los': 'Let’s start',
  'start.fortsetzen': 'Continue where I left off',
  'start.gespeichert': 'Your answers are saved on this device (last on {datum}).',
  'start.hinweis': 'The result is an estimate, not legal advice.',

  'nav.weiter': 'Next',
  'nav.zurueck': 'Back',
  'nav.ueberspringen': 'Skip',
  'nav.auswerten': 'See overview',
  'nav.zumErgebnis': 'Go to result',
  'nav.schritte': 'Steps',

  'fortschritt.frage': 'Question {n} of {gesamt}',
  'fortschritt.genauer': 'Extra question {n} of {gesamt}',
  'phase.fragen': 'Questions',
  'phase.ueberblick': 'Overview',
  'phase.genauer': 'Details',
  'phase.ergebnis': 'Result',
  'phase.erledigt': 'done',
  'phase.aktuell': 'current step',

  'feld.pflicht': 'required',
  'feld.optional': 'optional',
  'feld.euro': 'in euros per month',
  'feld.euroZeichen': '€',
  'feld.jahre': 'years',

  'fehler.titel': 'Please check these answers:',
  'fehler.auswahl': 'Please choose an answer.',
  'fehler.zahl': 'Please enter an amount, for example 450 or 450.50.',
  'fehler.betragPflicht': 'Please enter an amount. If there is none: 0.',
  'fehler.plz': 'The postcode has 5 digits, for example 10115.',
  'fehler.alterErwachsen': 'Please enter an age between 15 and 120.',
  'fehler.alterKind': 'Please enter an age between 0 and 30.',
  'fehler.ort': 'Please confirm your town.',

  'antwort.ja': 'Yes',
  'antwort.nein': 'No',

  'person.du': 'You',
  'person.partner': 'Partner',
  'kind.n': 'Child {n}',

  'frage.plz.titel': 'Where do you live?',
  'frage.plz.label': 'Postcode',
  'frage.plz.hilfe': '5 digits. We need it because rents differ from place to place.',
  'frage.plz.bestaetigen': 'Is {plz} in {ort}?',
  'frage.plz.ja': 'Yes, {ort}',
  'frage.plz.nein': 'No, a different town',
  'frage.plz.mehrere': 'Which town does {plz} belong to?',
  'frage.plz.keiner': 'None of these',
  'frage.plz.unbekannt': 'We do not have this town in our data yet. No problem – we will ask a bit more later.',

  'frage.haushalt.titel': 'Do you live alone or with a partner?',
  'frage.haushalt.hilfe':
    'This means someone who lives with you and shares money: marriage, civil partnership or a steady relationship. We ask about children next.',
  'frage.haushalt.allein': 'Alone',
  'frage.haushalt.alleinHilfe': 'without a partner',
  'frage.haushalt.paar': 'With a partner',
  'frage.haushalt.paarHilfe': 'married or living together as a couple',

  'frage.alter.titel': 'How old are you?',
  'frage.alter.titelPaar': 'How old are you both?',
  'frage.alter.label': 'Age of: {person}',
  'frage.alter.hilfe': 'In years.',

  'frage.kinder.titel': 'Do children live with you?',
  'frage.kinder.hilfe': 'Count all children who live with you – including adult children under 25.',
  'frage.kinder.anzahl': 'Number of children',
  'frage.kinder.weniger': 'One child less',
  'frage.kinder.mehr': 'One child more',
  'frage.kinder.alter': 'Age of child {n}',

  'frage.wohnform.titel': 'How do you live?',
  'frage.wohnform.miete': 'I rent',
  'frage.wohnform.mieteHilfe': 'including subletting',
  'frage.wohnform.eigentum': 'In my own home',
  'frage.wohnform.eigentumHilfe': 'own flat or own house',
  'frage.wohnform.sonstiges': 'Other',
  'frage.wohnform.sonstigesHilfe': 'e.g. with parents, in a hostel, without a home',

  'frage.kaltmiete.titel': 'How much is your rent?',
  'frage.kaltmiete.titelEigentum': 'How much are your housing costs?',
  'frage.kaltmiete.titelSonstiges': 'Do you pay anything for housing?',
  'frage.kaltmiete.label': 'Rent without heating',
  'frage.kaltmiete.labelEigentum': 'Housing costs without heating',
  'frage.kaltmiete.hilfe':
    'Basic rent plus service charges such as water and waste – but without heating and electricity. It is in your rental contract.',
  'frage.kaltmiete.hilfeEigentum': 'Loan interest and service charges such as water and waste – without heating.',
  'frage.kaltmiete.hilfeSonstiges': 'If you pay nothing, leave the field empty.',

  'frage.einkommen.titel': 'How much money comes in each month?',
  'frage.einkommen.hilfe': 'Only fill in what applies. Empty fields count as €0. Please do not include child benefit.',
  'einkommen.brutto': 'Wages from work (gross)',
  'einkommen.bruttoHilfe': 'Before deductions, including mini-jobs. It is at the top of your payslip.',
  'einkommen.rente': 'Pension (gross)',
  'einkommen.lohnersatz': 'Unemployment benefit, parental allowance or sickness benefit',
  'einkommen.sonstiges': 'Other money',
  'einkommen.sonstigesHilfe': 'For example maintenance paid to you.',

  'frage.ausbildung.titel': 'Are you at school, in vocational training or at university?',
  'frage.ausbildung.titelPaar': 'Is one of you at school, in vocational training or at university?',
  'frage.ausbildung.keine': 'No',
  'frage.ausbildung.schule': 'School',
  'frage.ausbildung.ausbildung': 'Vocational training',
  'frage.ausbildung.studium': 'University',

  'frage.bezug.titel': 'Do you already get Grundsicherungsgeld, Bürgergeld or social assistance?',
  'frage.bezug.hilfe': 'Basic income support in old age also counts.',

  'frage.mietstufe.titel': 'Do you know the rent level of your town?',
  'frage.mietstufe.hilfe':
    'The rent level (1 to 7) shows how expensive housing is in your town. Your housing benefit office knows it. If you do not know it, we calculate all levels.',
  'frage.mietstufe.stufe': 'Level {n}',
  'frage.mietstufe.weissNicht': 'I don’t know',

  'frage.heizkosten.titel': 'How much do you pay for heating?',
  'frage.heizkosten.label': 'Heating costs',
  'frage.heizkosten.hilfe': 'The monthly payment for heating and hot water. It is in your service charge statement.',

  'frage.netto.titel': 'How much pay do you receive?',
  'frage.netto.label': 'Net pay of: {person}',
  'frage.netto.hilfe': 'It is at the bottom of your payslip, often called “Auszahlungsbetrag”.',

  'frage.unterhalt.titel': 'Do your children get maintenance or advance maintenance?',
  'frage.unterhalt.hilfe': 'Amount per month. If there is none: 0.',
  'frage.unterhalt.label': 'Maintenance for child {n}',

  'frage.betreuung.titel': 'What are your children doing at the moment?',
  'frage.betreuung.kita': 'Daycare, nursery or childminder',
  'frage.betreuung.schule': 'School',
  'frage.betreuung.ausbildung': 'Vocational training or university',
  'frage.betreuung.keine': 'None of these',

  'frage.schwerbehinderung.titel': 'Does anyone have a severe disability or a care level?',
  'frage.schwerbehinderung.hilfe':
    'This means: degree of disability 100 – or a care level (Pflegegrad) and the person is cared for at home.',
  'frage.schwerbehinderung.person': 'Does this apply to: {person}?',

  'frage.vermoegen.titel': 'Do you have a lot of savings?',
  'frage.vermoegen.hilfe':
    'For example a large savings account, shares or a second house. A normal car and small savings usually do not count.',
  'frage.vermoegen.ja': 'Yes, quite a lot',
  'frage.vermoegen.nein': 'No',

  'zwischen.titel': 'A first overview',
  'zwischen.text': 'This is how it looks based on your answers. A few extra questions make the result more precise.',
  'zwischen.textFertig': 'This is how it looks based on your answers. We have everything we need.',
  'zwischen.genauer': 'Make it more precise ({anzahl} questions)',
  'zwischen.direkt': 'Go straight to the result',

  'ergebnis.titel': 'Your result',
  'ergebnis.intro':
    'You may be entitled to these benefits. The responsible office decides whether you get them. So: if in doubt, apply.',
  'ergebnis.disclaimerTitel': 'No legal advice, no guarantee',
  'ergebnis.disclaimer':
    'This is an estimate based on your answers. Only the authority can say for sure whether you get something and how much. Applying is free – please apply if something is “likely” or “possible”.',
  'ergebnis.leistungen': 'Benefits at a glance',
  'ergebnis.ansage': 'Your result is ready.',

  'regeln.titel': 'Rules version',
  'regeln.gueltig': 'Valid from {ab} to {bis}',
  'regeln.stand': 'Last checked on {datum}',
  'regeln.stichtag': 'Calculated for {datum}',
  'ort.label': 'Town',
  'ort.unbekannt': 'unknown',
  'ort.mietstufe': 'Rent level {stufe}',
  'ort.mietstufeManuell': 'Rent level {stufe} (your answer)',

  'status.wahrscheinlich.text': 'You may well be entitled – please apply.',
  'status.moeglich.text': 'You may be entitled – best to apply.',
  'status.eher_nicht.text': 'Based on your answers, probably not. If something changes, check again.',
  'status.unklar.text': 'We still need more information for this.',

  'leistung.deutsch': 'In German',
  'betrag.label': 'Estimated',
  'betrag.etwa': 'about {betrag} per month',
  'betrag.bisZu': 'up to {betrag} per month',
  'einschaetzung.label': 'Estimate',
  'einschaetzung.text': 'The rules leave room for interpretation here. So we say “possible” at most.',
  'einschaetzung.textNicht': 'The rules leave room for interpretation here. If in doubt, get advice.',

  'abschnitt.gruende': 'Why?',
  'abschnitt.annahmen': 'What we assumed',
  'abschnitt.wechselwirkungen': 'How it works with other benefits',
  'abschnitt.quellen': 'Sources',
  'abschnitt.antrag': 'How to apply',
  'abschnitt.details': 'Reasons and sources',

  'quelle.gueltigAb': 'valid from {datum}',
  'quelle.geprueft': 'checked on {datum}',
  'link.extern': '(opens a new page)',

  'antrag.wo': 'Where?',
  'antrag.link': 'Go to the office',
  'antrag.linkOrt': 'Go to the office in {ort}',
  'antrag.unterlagen': 'Documents you need',
  'antrag.unterlagenHinweis': 'Tick what you already have.',
  'antrag.frist': 'Important',
  'antrag.formlosKopieren': 'Copy text',
  'antrag.formlosKopiert': 'Text copied.',
  'antrag.formlosFehler': 'Copying did not work. Select the text and copy it yourself.',
  'antrag.formlosDeutsch': 'The text is in German because the authority needs it that way.',
  'antrag.formlosFeld': 'Text for the informal application',

  'aktionen.titel': 'Keep your result',
  'aktionen.drucken': 'Print or save as PDF',
  'aktionen.text': 'Save as text',
  'aktionen.json': 'Save as file (JSON)',
  'aktionen.aendern': 'Change answers',
  'aktionen.neu': 'Start again',
  'aktionen.dateiname': 'am-i-entitled',

  'speicher.titel': 'Your data',
  'speicher.merken': 'Remember on this device',
  'speicher.merkenHilfe':
    'Only if you tick this, we save your answers in this browser – so you can continue later. Nothing is sent.',
  'speicher.loeschen': 'Delete saved data',
  'speicher.geloescht': 'Saved data has been deleted.',
  'speicher.aktiv': 'Your answers are saved on this device.',

  'footer.privat': 'Everything runs in your browser. No data is sent.',
  'footer.beratung': 'Not legal advice. Social counselling services (e.g. Caritas, Diakonie, consumer advice centres) can help.',
  'footer.lizenz': 'Free software (AGPL-3.0)',

  'ansage.schritt': '{titel} – {fortschritt}',

  'export.titel': 'Am I entitled to this? – My result',
  'export.erstellt': 'Created on {datum}',
  'export.status': 'Estimate',
};
