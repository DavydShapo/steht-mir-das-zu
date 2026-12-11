import { expect, type Page } from '@playwright/test';

/** Wartet, bis die Seitenüberschrift den Fokus hat (Schrittwechsel fertig). */
export async function schrittGeladen(page: Page, titel: string | RegExp): Promise<void> {
  const h1 = page.locator('#seiten-titel');
  await expect(h1).toHaveText(titel);
  await expect(h1).toBeFocused();
}

export async function weiter(page: Page, name: string | RegExp = 'Weiter'): Promise<void> {
  await page.getByRole('button', { name, exact: typeof name === 'string' }).click();
}

/** Basisfragen für eine Familie in Berlin (2 Erwachsene, 2 Kinder, 2.400 € brutto). */
export async function familieBerlinBasis(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Los geht’s' }).click();

  await schrittGeladen(page, 'Wo wohnst du?');
  await page.getByLabel('Postleitzahl').fill('10115');
  await page.getByLabel('Ja, Berlin').check();
  await weiter(page);

  await schrittGeladen(page, 'Lebst du allein oder mit Partner/in?');
  await page.getByLabel('Mit Partner/in').check();
  await weiter(page);

  await schrittGeladen(page, 'Wie alt seid ihr?');
  await page.getByLabel('Alter von: Du').fill('35');
  await page.getByLabel('Alter von: Partner/in').fill('33');
  await weiter(page);

  await schrittGeladen(page, 'Leben Kinder bei dir?');
  await page.getByRole('button', { name: 'Ein Kind mehr' }).click();
  await page.getByRole('button', { name: 'Ein Kind mehr' }).click();
  await page.getByLabel('Alter vom 1. Kind').fill('4');
  await page.getByLabel('Alter vom 2. Kind').fill('8');
  await weiter(page);

  await schrittGeladen(page, 'Wie wohnst du?');
  await page.getByLabel('Zur Miete').check();
  await weiter(page);

  await schrittGeladen(page, 'Wie hoch ist deine Miete?');
  await page.getByLabel('Miete ohne Heizung').fill('750');
  await weiter(page);

  await schrittGeladen(page, 'Wie viel Geld kommt jeden Monat rein?');
  await page.getByRole('group', { name: 'Du', exact: true }).getByLabel('Lohn aus Arbeit (brutto)').fill('2.400');
  await weiter(page);

  await schrittGeladen(page, /Geht jemand von euch zur Schule/);
  await page.getByRole('radiogroup', { name: /^Du/ }).getByLabel('Nein').check();
  await page.getByRole('radiogroup', { name: /^Partner\/in/ }).getByLabel('Nein').check();
  await weiter(page);

  await schrittGeladen(page, /Bekommst du schon Grundsicherungsgeld/);
  await page.getByLabel('Nein').check();
  await weiter(page, 'Auswerten');

  await schrittGeladen(page, 'Ein erster Überblick');
}

/** Kompletter Durchlauf bis zum Ergebnis (Vertiefung übersprungen). */
export async function familieBerlinErgebnis(page: Page): Promise<void> {
  await familieBerlinBasis(page);
  await page.getByRole('button', { name: 'Direkt zum Ergebnis' }).click();
  await schrittGeladen(page, 'Dein Ergebnis');
}

/** Karte einer Leistung im Ergebnis (benannte Region). */
export function leistung(page: Page, name: string) {
  return page.getByRole('region', { name, exact: true });
}
