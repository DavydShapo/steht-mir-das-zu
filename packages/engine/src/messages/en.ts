import type { MessageKey } from './de.ts';

/** English texts. The type forces every German key to be translated. */
export const en: Record<MessageKey, string> = {
  'leistung.wohngeld.name': 'Housing benefit',
  'leistung.wohngeld.kurz': 'Help with paying rent',
  'leistung.kinderzuschlag.name': 'Child supplement',
  'leistung.kinderzuschlag.kurz': 'Money for families with low income, on top of child benefit',
  'leistung.bildung_teilhabe.name': 'Education and participation package',
  'leistung.bildung_teilhabe.kurz': 'Money for school supplies, lunch, trips, sports and music',
  'leistung.grundsicherung.name': 'Basic income support',
  'leistung.grundsicherung.kurz': 'Money to live on when income and other help are not enough (formerly Bürgergeld)',
  'leistung.grundsicherung.alter.name': 'Basic income support in old age',

  'status.wahrscheinlich': 'Likely',
  'status.moeglich': 'Possible',
  'status.eher_nicht': 'Unlikely',
  'status.unklar': 'Not clear yet',

  'regeln.hinweis.grundsicherungsgeld': 'Since 1 July 2026, Bürgergeld is called “Grundsicherungsgeld”.',
  'regeln.hinweis.wohngeld2027':
    'The government plans changes to housing benefit for 2027. The law has not been passed yet. We use the 2026 values.',
  'regeln.hinweis.veraltet': 'Our rules are only valid until {bis:datum}. Newer values are missing – the result may differ.',
  'regeln.hinweis.zuFrueh': 'Our rules only apply from {ab:datum}.',

  'grund.angabenFehlen': 'We still need more information for this.',
  'grund.vermoegen': 'You said your savings are above the allowed limits. In that case this benefit is usually not paid.',

  'wohngeld.eigentum':
    'For homeowners there is a “Lastenzuschuss”. We cannot calculate it yet. Please ask your housing benefit office.',
  'wohngeld.wohnformSonstiges': 'We cannot assess housing benefit for your living situation yet.',
  'wohngeld.ausbildungAusschluss':
    'People in studies or training that can be funded by BAföG or vocational training allowance usually do not get housing benefit. There are exceptions.',
  'wohngeld.rechnung':
    'We calculate with {personen} person(s), rent level {stufe}, countable rent of {miete:euro} and countable income of {einkommen:euro} per month.',
  'wohngeld.ueberHoechstbetrag': 'Your rent is above the limit. At most {hoechstbetrag:euro} counts.',
  'wohngeld.freibetraege': 'Allowances reduce your countable income by {betrag:euro} per year.',
  'wohngeld.zuViel': 'Your income is probably too high for housing benefit (amounts below {grenze:euro} per month are not paid).',
  'wohngeld.anspruch': 'Your income is below the limit. Housing benefit: about {betrag:spanne} per month.',
  'wohngeld.knapp': 'You are close to the limit. Housing benefit: about {betrag:spanne} per month.',
  'wohngeld.abhaengigVonMietstufe': 'This depends on the rent level of your town: about {betrag:spanne} per month.',

  'kiz.keineKinder': 'Child supplement is only paid for children living with you.',
  'kiz.keineKindergeldKinder': 'Child supplement is only paid for children under 25 for whom you receive child benefit.',
  'kiz.mindesteinkommen':
    'For child supplement you need at least {mindest:euro} gross income per month. You entered {brutto:euro}.',
  'kiz.rechnung': 'Your needs as parents: about {bedarf:euro}. Your countable income: about {einkommen:euro} per month.',
  'kiz.einkommenZuHoch': 'Your income is probably too high for child supplement.',
  'kiz.anspruch': 'Child supplement for {kinder} child(ren): about {betrag:spanne} per month.',

  'gs.rechnung': 'Your needs including rent and heating: about {bedarf:euro}. Your income (including child benefit if you have children): about {einkommen:euro} per month.',
  'gs.einkommenReicht': 'Your income probably covers your needs.',
  'gs.luecke': 'About {betrag:spanne} per month are missing.',
  'gs.lueckeOhneVorrang': 'Without housing benefit and child supplement about {betrag:spanne} per month would be missing.',
  'gs.bereitsBezug': 'You already receive this benefit.',

  'annahme.mietstufeUnbekannt':
    'We do not know the rent level of your town, so we calculated all levels. Your housing benefit office knows it.',
  'annahme.heizkostenGeschaetzt': 'Heating costs are missing. We used {betrag:euro} per month.',
  'annahme.kindergeldVolljaehrig': 'We assume you receive child benefit for your adult children.',
  'annahme.nettoGeschaetzt': 'Your net wage is missing. We estimated it from the gross wage.',
  'annahme.grundsicherungAlterVereinfacht':
    'For people of retirement age we use a simplified calculation. Allowances for pensions with basic pension periods are not included.',
  'annahme.mieteAngemessen':
    'We assume your rent counts as “reasonable”. Each city or district sets its own limit.',

  'matrix.wohngeld.kinderzuschlag': 'You can receive housing benefit and child supplement together.',
  'matrix.wohngeld.grundsicherung':
    'Housing benefit comes before basic income support if it is enough together with your income. You cannot get both at the same time.',
  'matrix.kinderzuschlag.grundsicherung':
    'Child supplement is only paid if, with it (and housing benefit), you can manage without basic income support.',
  'matrix.basisBuT':
    'Anyone receiving basic income support, child supplement or housing benefit can get the education and participation package.',

  'ww.vorrangReicht':
    'With housing benefit and/or child supplement your money is probably enough. These come first, so basic income support is unlikely.',
  'ww.vorrangReichtBeiBezug':
    'With housing benefit and/or child supplement your money would probably be enough. The job centre or social welfare office may ask you to apply for them.',
  'ww.verhindertGrundsicherung': 'Together with your income this is probably enough – then you do not need basic income support.',
  'ww.erweiterterZugang':
    'At most {grenze:euro} are missing. Then you may choose: child supplement (and housing benefit) or basic income support.',
  'ww.wahlrecht': 'You probably have a choice here. Get advice on what is better for you.',
  'ww.grundsicherungStattWohngeld':
    'Even with this benefit your money is probably not enough. Then basic income support may apply – it already includes rent.',
  'ww.kizReichtNicht': 'Even with child supplement and housing benefit your money is probably not enough. Then basic income support may apply.',
  'ww.vorrangReichtNicht': 'Even with housing benefit and child supplement about {rest:euro} per month are still missing.',
  'ww.knapp':
    'It is close: whether housing benefit/child supplement are enough or basic income support fits better depends on exact numbers. Best apply for both or get advice.',

  'but.keineKinder': 'The education and participation package is for children and young people under 25.',
  'but.ueber': 'If you receive {basis:leistung}, you can also get the education and participation package.',
  'but.basisUnklar': 'This depends on whether you receive other benefits. We still need more information.',
  'but.nurBuT':
    'Assessment: your income just covers the basics, but not school supplies, trips or lunch. In that case the package alone may be paid.',
  'but.keineBasis': 'Without basic income support, child supplement or housing benefit the package is usually not paid.',

  'ww.plausibilitaet': "Housing benefit has its own, higher savings limits and does not always exclude students. The office will still ask how you cover your living costs.",
  'ww.bezugTrotzDeckung': "You said you receive this benefit. By your numbers, your income is enough. Have your notice checked, e.g. by a social counselling service.",
  'ww.wohngeldUnklar': "This depends on how much housing benefit or homeowner subsidy you get. We cannot calculate that yet.",
  'ww.wahlrechtWohngeld': "After allowances there is a gap on paper. Housing benefit may still fit – the office checks whether you can live on it. You may also apply for basic income support; get advice on what is better.",
  'gs.studium': "Students usually do not get basic income support. There are exceptions, e.g. additional needs.",
  'annahme.keineLohnsteuer': "We assume no income tax is deducted from your wage (tax class I). Otherwise housing benefit is a bit lower.",
  'annahme.grundrente': "If you have at least 33 years of basic pension periods, part of your pension is exempt. We did not include that – housing benefit may be higher.",
  'annahme.regelaltersgrenze': "In 2026 the retirement age is 66 years and a few months. Whether the job centre or the social welfare office is responsible depends on your birth month.",
  'annahme.renteKvPv': "We deducted about {prozent} % of the pension for health and care insurance.",
  'annahme.kindUeber25': "Children aged 25 and over no longer belong to your household for basic income support. They can apply themselves.",
  'annahme.volljaehrigSchule': "We assume your adult child still goes to school.",
  'leistung.grundsicherung.alter.kurz': "Money to live on at retirement age when pension and other help are not enough",
  'antrag.grundsicherung.alter.wo': "Social welfare office of your city or district. The pension insurance also accepts the application.",
  'antrag.wohngeld.wo': 'Housing benefit office of your city, municipality or district. Many places offer an online application.',
  'antrag.kinderzuschlag.wo': 'Family benefits office (Familienkasse) of the Federal Employment Agency – easiest online.',
  'antrag.bildung_teilhabe.wo':
    'With basic income support: at the job centre. With child supplement or housing benefit: at the education and participation office of your city or district.',
  'antrag.grundsicherung.wo': 'Job centre of your city or district – also online.',

  'frist.abAntragsmonat':
    'Money is usually only paid from the month you apply. So apply soon – if needed, first with an informal letter.',
  'frist.but':
    'With child supplement or basic income support, school supplies money is usually paid automatically. Other items (trips, lunch, tutoring) need a separate application.',

  'unterlage.ausweis': 'ID card or passport (with residence permit if needed)',
  'unterlage.mietvertrag': 'Rental contract and latest utility bill',
  'unterlage.mietzahlung': 'Proof of current rent (e.g. bank statement)',
  'unterlage.einkommen': 'Payslips of the last months (for child supplement: the last 6 months)',
  'unterlage.rente': 'Pension notice',
  'unterlage.weitereEinkommen': 'Notices about other income (unemployment benefit, parental allowance, maintenance, advance maintenance)',
  'unterlage.kindergeld': 'Child benefit number or notice',
  'unterlage.kontoauszuege': 'Bank statements of the last months',
  'unterlage.vermoegen': 'Proof of savings',
  'unterlage.schule': 'School certificate or daycare contract',
  'unterlage.bescheid': 'Notice about housing benefit, child supplement or basic income support',

  'formlos.titel': 'Informal application',
  'formlos.erklaerung':
    'An informal application secures the month you applied. Send it to the responsible office (letter, email or in person). You can hand in the forms later. Write it in German – you can use the text below.',
  'formlos.text':
    'Antrag auf {leistung:leistung}\n\nSehr geehrte Damen und Herren,\n\nhiermit beantrage ich {leistung:leistung} ab sofort. Die nötigen Unterlagen und Formulare reiche ich nach. Bitte bestätigen Sie mir den Eingang dieses Antrags.\n\nMit freundlichen Grüßen\n\n[Vorname Nachname]\n[Adresse]\n[Geburtsdatum]\n[Datum, Unterschrift]',
};
