import { defineConfig, type Plugin } from 'vite';

/**
 * Die CSP in index.html verbietet jede Verbindung (`connect-src 'none'`).
 * Nur der Dev-Server braucht WebSockets für Hot Reload.
 */
const devCsp = (): Plugin => ({
  name: 'smdz-dev-csp',
  apply: 'serve',
  transformIndexHtml: (html) => html.replace("connect-src 'none'", "connect-src 'self' ws: wss:"),
});
import solid from '@solidjs/vite-plugin';

// Statische Seite: relative Pfade, damit sie in jedem Unterordner läuft.
export default defineConfig({
  base: './',
  plugins: [solid(), devCsp()],
  build: { target: 'es2022', sourcemap: false },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
