import { expect, test, type Page } from '@playwright/test';
import { leistung, schrittGeladen } from './helfer.ts';

/** Beschreibung des fokussierten Elements (Label oder Text). */
async function fokus(page: Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return '';
    if (el instanceof HTMLInputElement) return `${el.type}:${el.labels?.[0]?.textContent?.trim() ?? ''}`;
    return `${el.tagName.toLowerCase()}:${el.textContent?.trim() ?? ''}`;
  });
}

/** Drückt Tab, bis das fokussierte Element passt (höchstens 40-mal). */
async function tabBis(page: Page, muster: RegExp): Promise<void> {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (muster.test(await fokus(page))) return;
  }
  throw new Error(`Nicht per Tab erreichbar: ${muster}`);
}

test('Durchlauf nur mit der Tastatur', async ({ page }) => {
  await page.goto('/');
  // Skip-Link ist das erste Element.
  await page.keyboard.press('Tab');
  expect(await fokus(page)).toMatch(/Zum Inhalt springen/);

  await tabBis(page, /^button:Los geht’s/);
  await page.keyboard.press('Enter');
  await schrittGeladen(page, 'Wo wohnst du?');

  await tabBis(page, /^text:Postleitzahl/);
  await page.keyboard.type('10115');
  await tabBis(page, /^radio:Ja, Berlin/);
  await page.keyboard.press('Space');
  await tabBis(page, /^button:Weiter/);
  await page.keyboard.press('Enter');

  await schrittGeladen(page, 'Lebst du allein oder mit Partner/in?');
  await tabBis(page, /^radio:Allein/);
  await page.keyboard.press('Space');
  await tabBis(page, /^button:Weiter/);
  await page.keyboard.press('Enter');

  await schrittGeladen(page, 'Wie alt bist du?');
  await tabBis(page, /^text:Alter von: Du/);
  await page.keyboard.type('29');
  await page.keyboard.press('Enter'); // Enter im Textfeld = Weiter

  await schrittGeladen(page, 'Leben Kinder bei dir?');
  await tabBis(page, /^button:$/); // „Ein Kind mehr“ hat nur ein aria-label
  await tabBis(page, /^text:Anzahl Kinder/);
  await page.keyboard.press('Control+A');
  await page.keyboard.type('1');
  await tabBis(page, /^text:Alter vom 1\. Kind/);
  await page.keyboard.type('7');
  await page.keyboard.press('Enter');

  await schrittGeladen(page, 'Wie wohnst du?');
  await tabBis(page, /^radio:Zur Miete/);
  await page.keyboard.press('Space');
  await tabBis(page, /^button:Weiter/);
  await page.keyboard.press('Enter');

  await schrittGeladen(page, 'Wie hoch ist deine Miete?');
  await tabBis(page, /^text:Miete ohne Heizung/);
  await page.keyboard.type('520');
  await page.keyboard.press('Enter');

  await schrittGeladen(page, 'Wie viel Geld kommt jeden Monat rein?');
  await tabBis(page, /^text:Lohn aus Arbeit/);
  await page.keyboard.type('1400');
  await page.keyboard.press('Enter');

  await schrittGeladen(page, /Gehst du zur Schule/);
  await tabBis(page, /^radio:Nein/);
  await page.keyboard.press('Space');
  await tabBis(page, /^button:Weiter/);
  await page.keyboard.press('Enter');

  await schrittGeladen(page, /Bekommst du schon/);
  await tabBis(page, /^radio:Ja/);
  await page.keyboard.press('ArrowRight'); // Pfeiltaste wählt „Nein“
  await tabBis(page, /^button:Auswerten/);
  await page.keyboard.press('Enter');

  await schrittGeladen(page, 'Ein erster Überblick');
  await tabBis(page, /^button:Direkt zum Ergebnis/);
  await page.keyboard.press('Enter');

  await schrittGeladen(page, 'Dein Ergebnis');
  await expect(leistung(page, 'Wohngeld')).toBeVisible();
});
