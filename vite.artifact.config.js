// Construye un solo archivo HTML (sin service worker) para publicarlo como artefacto.
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import woff2Only from './build/woff2-only.js';

export default defineConfig({
  base: './',
  build: { outDir: 'dist-artifact', assetsInlineLimit: 100_000_000 },
  plugins: [
    woff2Only(),
    {
      name: 'sin-pwa',
      resolveId: (id) => (id === 'virtual:pwa-register' ? '\0pwa-stub' : null),
      load: (id) => (id === '\0pwa-stub' ? 'export const registerSW = () => () => {};' : null),
    },
    viteSingleFile(),
  ],
});
