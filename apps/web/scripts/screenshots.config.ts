import { defineConfig } from '@playwright/test';
import basis from '../playwright.config.ts';

// Wie die E2E-Konfiguration, aber nur für Screenshots.
export default defineConfig({ ...basis, testDir: '.', testMatch: 'screenshots.ts' });
