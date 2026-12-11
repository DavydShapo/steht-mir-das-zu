import { antragshilfe, formatiere, lohntSichAntrag, text, type Answers, type CheckResult, type RuleSet } from '@smdz/engine';
import { datumFormat, engineSprache, uebersetze, type UiSprache } from '../i18n/index.ts';
import { betragText, leistungsName } from './anzeige.ts';

/** Maschinenlesbarer Export (zum späteren Nachsehen). Rein lokal. */
export function alsJson(antworten: Answers, ergebnis: CheckResult, erstellt: string): string {
  return JSON.stringify({ app: 'steht-mir-das-zu', format: 1, erstellt, antworten, ergebnis }, null, 2);
}

/** Lesbarer Text-Export in der gewählten Sprache. */
export function alsText(s: UiSprache, rs: RuleSet, antworten: Answers, ergebnis: CheckResult, erstelltIso: string): string {
  const es = engineSprache(s);
  const t = (k: Parameters<typeof uebersetze>[1], p?: Record<string, string | number>) => uebersetze(s, k, p);
  const z: string[] = [];
  z.push(t('export.titel'), '='.repeat(40), t('export.erstellt', { datum: datumFormat(s, erstelltIso) }));
  z.push(
    `${t('regeln.titel')}: ${ergebnis.regeln.titel} – ${t('regeln.stand', { datum: datumFormat(s, ergebnis.regeln.stand) })}`,
  );
  for (const h of ergebnis.regeln.hinweise) z.push(`! ${formatiere(es, h)}`);
  z.push('', `${t('ergebnis.disclaimerTitel')}: ${t('ergebnis.disclaimer')}`);

  for (const l of ergebnis.leistungen) {
    z.push('', '-'.repeat(40));
    z.push(leistungsName(s, l.id, l.variante), `${t('export.status')}: ${text(es, `status.${l.status}`)}`);
    const betrag = betragText(s, l.betragMonat);
    if (betrag) z.push(betrag);
    for (const g of l.gruende) z.push(`- ${formatiere(es, g)}`);
    for (const a of l.annahmen) z.push(`- ${formatiere(es, a)}`);
    for (const w of l.wechselwirkungen) z.push(`- ${formatiere(es, w)}`);
    if (lohntSichAntrag(l)) {
      const hilfe = antragshilfe(rs, antworten, ergebnis.ort.gemeindeId, l.id, l.variante);
      z.push('', `${t('antrag.wo')} ${formatiere(es, hilfe.wo)}`, hilfe.link);
      z.push(`${t('antrag.unterlagen')}:`);
      for (const u of hilfe.unterlagen) z.push(`[ ] ${formatiere(es, u)}`);
      z.push(`${t('antrag.frist')}: ${formatiere(es, hilfe.frist)}`);
    }
    z.push('', `${t('abschnitt.quellen')}:`);
    for (const q of l.quellen) {
      z.push(`- ${q.title} (${t('quelle.gueltigAb', { datum: datumFormat(s, q.gueltigAb) })}, ${t('quelle.geprueft', { datum: datumFormat(s, q.geprueftAm) })}) ${q.url}`);
    }
  }
  return `${z.join('\n')}\n`;
}

/** Löst einen Download im Browser aus – ohne Netzwerk. */
export function herunterladen(dateiname: string, inhalt: string, typ: string): void {
  const url = URL.createObjectURL(new Blob([inhalt], { type: `${typ};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = dateiname;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
