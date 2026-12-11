import { defineConfig } from 'vitest/config';

// Unit-Tests nur für reine Logik (ohne DOM).
export default defineConfig({
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
