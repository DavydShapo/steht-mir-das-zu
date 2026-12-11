import { expect, test } from '@playwright/test';
import { familieBerlinBasis, familieBerlinErgebnis, leistung, schrittGeladen, weiter } from './helfer.ts';

test('Familie in Berlin: Wohngeld und Kinderzuschlag werden angezeigt', async ({ page, baseURL }) => {
  const fremd: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(baseURL ?? '') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) fremd.push(r.url());
  });

  await familieBerlinErgebnis(page);

  const wohngeld = leistung(page, 'Wohngeld');
  await expect(wohngeld).toBeVisible();
  await expect(wohngeld.locator('.status')).toHaveText(/Wahrscheinlich|Möglich/);
  await expect(wohngeld).toContainText('etwa');

  const kiz = leistung(page, 'Kinderzuschlag');
  await expect(kiz).toBeVisible();
  await expect(kiz.locator('.status')).toHaveText(/Wahrscheinlich|Möglich/);
  await expect(kiz.getByRole('link', { name: /Zur Antragsstelle/ })).toBeVisible();

  // Regelstand und Hinweis „keine Garantie“ sind sichtbar.
  await expect(page.getByRole('heading', { name: /Regelstand/ })).toBeVisible();
  await expect(page.getByText('Keine Rechtsberatung, keine Garantie')).toBeVisible();
  await expect(page.getByText(/Ort: Berlin/)).toBeVisible();

  // Formloser Antrag ist auf Deutsch.
  await kiz.getByText('Formloser Antrag', { exact: true }).click();
  await expect(kiz.getByRole('textbox', { name: 'Text für den formlosen Antrag' })).toHaveValue(/hiermit beantrage ich Kinderzuschlag/);

  // Es wurde nichts an fremde Server gesendet.
  expect(fremd).toEqual([]);
});

test('Vertiefung: Fragen beantworten und Ergebnis bleibt erreichbar', async ({ page }) => {
  await familieBerlinBasis(page);
  await page.getByRole('button', { name: /Genauer machen/ }).click();
  await schrittGeladen(page, 'Wie viel zahlst du für die Heizung?');
  await page.getByLabel('Heizkosten').fill('95,50');
  await weiter(page);
  await schrittGeladen(page, 'Wie viel Lohn wird ausgezahlt?');
  await page.getByLabel('Lohn netto von: Du').fill('1750');
  await weiter(page);
  // Weitere Fragen überspringen, bis das Ergebnis kommt.
  for (let i = 0; i < 10; i++) {
    if ((await page.locator('#seiten-titel').textContent()) === 'Dein Ergebnis') break;
    await page.getByRole('button', { name: 'Überspringen' }).click();
  }
  await schrittGeladen(page, 'Dein Ergebnis');
  await expect(leistung(page, 'Kinderzuschlag')).toBeVisible();
});

test('Fehler werden zusammengefasst und am Feld verknüpft', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Los geht’s' }).click();
  await schrittGeladen(page, 'Wo wohnst du?');
  await page.getByLabel('Postleitzahl').fill('123');
  await weiter(page);
  const liste = page.getByRole('alert');
  await expect(liste).toBeFocused();
  await expect(liste).toContainText('Die Postleitzahl hat 5 Ziffern');
  const feld = page.getByLabel('Postleitzahl');
  await expect(feld).toHaveAttribute('aria-invalid', 'true');
  await expect(feld).toHaveAccessibleDescription(/Die Postleitzahl hat 5 Ziffern/);
  await liste.getByRole('link').click();
  await expect(feld).toBeFocused();
});

test('Unbekannte PLZ: Hinweis statt Ortsbestätigung, Zurück behält Eingaben', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Los geht’s' }).click();
  await page.getByLabel('Postleitzahl').fill('99999');
  await expect(page.getByText(/Diesen Ort haben wir noch nicht/)).toBeVisible();
  await weiter(page);
  await schrittGeladen(page, 'Lebst du allein oder mit Partner/in?');
  // Zurück ist jederzeit möglich, Eingaben bleiben erhalten.
  await page.getByRole('button', { name: 'Zurück' }).click();
  await schrittGeladen(page, 'Wo wohnst du?');
  await expect(page.getByLabel('Postleitzahl')).toHaveValue('99999');
});
