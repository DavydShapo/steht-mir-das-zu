import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Im Container ist ein Chromium vorinstalliert; nur nutzen, wenn vorhanden.
const VORINSTALLIERT = '/opt/pw-browsers/chromium';
const launchOptions = existsSync(VORINSTALLIERT) ? { executablePath: VORINSTALLIERT } : {};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
    locale: 'de-DE',
    launchOptions,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions } }],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
