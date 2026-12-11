import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { familieBerlinErgebnis, schrittGeladen } from './helfer.ts';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function pruefe(page: Page): Promise<void> {
  // Alle aufklappbaren Bereiche öffnen, damit axe auch deren Inhalt prüft.
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  const ergebnis = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const kurz = ergebnis.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(kurz).toEqual([]);
}

for (const schema of ['light', 'dark'] as const) {
  test.describe(`axe (${schema})`, () => {
    test.use({ colorScheme: schema });

    test('Startseite', async ({ page }) => {
      await page.goto('/');
      await pruefe(page);
    });

    test('Fragenschritt mit Fehler und Ortsbestätigung', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Los geht’s' }).click();
      await schrittGeladen(page, 'Wo wohnst du?');
      await page.getByLabel('Postleitzahl').fill('10115');
      await page.getByRole('button', { name: 'Weiter' }).click();
      await expect(page.getByRole('alert')).toBeVisible();
      await pruefe(page);
    });

    test('Ergebnis', async ({ page }) => {
      await familieBerlinErgebnis(page);
      await pruefe(page);
    });

    test('Ergebnis auf Englisch', async ({ page }) => {
      await familieBerlinErgebnis(page);
      await page.getByLabel('Sprache').selectOption('en');
      await expect(page.locator('#seiten-titel')).toHaveText('Your result');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      // Deutscher Name bleibt sichtbar.
      await expect(page.getByRole('region', { name: 'Housing benefit' })).toContainText('Wohngeld');
      await pruefe(page);
    });
  });
}

test('Manueller Dunkelmodus setzt data-theme und bleibt axe-konform', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Darstellung').selectOption('dunkel');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dunkel');
  await pruefe(page);
});

test('Startseite auf Englisch', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Sprache').selectOption('en');
  await expect(page.locator('#seiten-titel')).toHaveText('Could you get money from the state?');
  await pruefe(page);
});
