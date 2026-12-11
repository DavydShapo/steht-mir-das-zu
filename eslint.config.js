// @ts-check
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const browserUndNode = ['window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'fetch', 'XMLHttpRequest', 'location', 'history', 'process', 'require', 'Buffer', 'setTimeout', 'setInterval'];

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '**/playwright-report/**', '**/test-results/**', '**/coverage/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    // Die Engine ist framework- und plattformfrei: keine Pakete, keine Browser-/Node-APIs.
    files: ['packages/engine/src/**/*.ts'],
    ignores: ['packages/engine/src/**/*.test.ts', 'packages/engine/src/test-support/**'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '^(?!\\.{1,2}/)', message: 'Die Engine darf nur relative Importe nutzen (keine Pakete, kein Framework).' }] },
      ],
      'no-restricted-globals': ['error', ...browserUndNode.map((name) => ({ name, message: 'Die Engine darf keine Browser- oder Node-APIs benutzen.' }))],
    },
  },
  {
    files: ['packages/engine/src/**/*.test.ts', 'packages/engine/src/test-support/**', '**/*.config.ts', '**/*.config.js', 'apps/web/e2e/**', 'apps/web/scripts/**'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
  },
);
