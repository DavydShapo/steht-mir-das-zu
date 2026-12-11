import { expect, test, type Page } from '@playwright/test';
import { familieBerlinErgebnis } from './helfer.ts';

async function keinQuerScrollen(page: Page): Promise<void> {
  const masse = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: document.documentElement.clientWidth }));
  expect(masse.scroll).toBeLessThanOrEqual(masse.sicht);
}

for (const breite of [390, 1200]) {
  test(`RTL: Layout bricht nicht (${breite}px)`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: 900 });
    await page.goto('/');
    await page.evaluate(() => (document.documentElement.dir = 'rtl'));
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await keinQuerScrollen(page);

    await familieBerlinErgebnis(page);
    await page.evaluate(() => (document.documentElement.dir = 'rtl'));
    await keinQuerScrollen(page);
    const karte = page.locator('.karte--status').first();
    await expect(karte).toBeVisible();
    await page.screenshot({ path: test.info().outputPath(`rtl-${breite}.png`), fullPage: true });
  });
}
