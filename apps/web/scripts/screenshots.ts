/**
 * Erzeugt Screenshots vom Ergebnis (hell + dunkel) für Design-Reviews.
 * Aufruf: npx playwright test -c scripts/screenshots.config.ts
 */
import { test } from '@playwright/test';
import { familieBerlinErgebnis } from '../e2e/helfer.ts';

const ZIEL = process.env['SCREENS_DIR'] ?? 'test-results/screenshots';

for (const schema of ['light', 'dark'] as const) {
  test(`Ergebnis ${schema}`, async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: schema, deviceScaleFactor: 2, viewport: { width: 1280, height: 900 }, locale: 'de-DE' });
    const page = await ctx.newPage();
    await familieBerlinErgebnis(page);
    await page.locator('#seiten-titel').blur();
    await page.screenshot({ path: `${ZIEL}/ergebnis-${schema === 'light' ? 'hell' : 'dunkel'}.png`, fullPage: true });
    await ctx.close();
  });
}
