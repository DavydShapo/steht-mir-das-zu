import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

// Statische Seite: relative Pfade, damit sie in jedem Unterordner läuft.
export default defineConfig({
  base: './',
  plugins: [solid()],
  build: { target: 'es2022', sourcemap: false },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
