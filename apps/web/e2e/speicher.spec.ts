import { expect, test, type Page } from '@playwright/test';
import { schrittGeladen, weiter } from './helfer.ts';

const SCHLUESSEL = 'smdz:v1';
const gespeichert = (page: Page) => page.evaluate((k) => localStorage.getItem(k), SCHLUESSEL);

test('Speichern nur mit Häkchen, Löschen entfernt die Daten', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Los geht’s' }).click();
  await page.getByLabel('Postleitzahl').fill('10115');
  await page.getByLabel('Ja, Berlin').check();
  await weiter(page);
  await schrittGeladen(page, 'Lebst du allein oder mit Partner/in?');

  // Ohne Häkchen: nichts gespeichert.
  expect(await gespeichert(page)).toBeNull();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);

  // Mit Häkchen: gespeichert, inklusive Antworten.
  await page.getByLabel('Auf diesem Gerät merken').check();
  await expect.poll(() => gespeichert(page)).toContain('"plz":"10115"');

  // Nach Neuladen kann man weitermachen.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Weitermachen, wo ich war' })).toBeVisible();
  await expect(page.getByLabel('Auf diesem Gerät merken')).toBeChecked();

  // Löschen entfernt alles.
  await page.getByRole('button', { name: 'Gespeicherte Daten löschen' }).click();
  await expect(page.getByText('Gespeicherte Daten wurden gelöscht.')).toBeVisible();
  expect(await gespeichert(page)).toBeNull();
  await expect(page.getByLabel('Auf diesem Gerät merken')).not.toBeChecked();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Weitermachen, wo ich war' })).toHaveCount(0);
});
