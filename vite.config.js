import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import woff2Only from './build/woff2-only.js';

// GitHub Pages publica el repo en /<nombre-del-repo>/.
// Si cambias el nombre del repo, cambia también BASE (o define la variable BASE al construir).
const BASE = process.env.BASE ?? '/Cloze_App/';

export default defineConfig({
  base: BASE,
  plugins: [
    woff2Only(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // lo registramos nosotros en src/core/pwa.js
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Word Forge',
        short_name: 'Word Forge',
        description: 'Prepara tu examen de inglés: gramática, diálogos, listening y cloze.',
        lang: 'es',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F2F4F8',
        theme_color: '#2546CF',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Todo (código, estilos, fuentes y audios) queda guardado para usarse sin internet.
        globPatterns: ['**/*.{js,css,html,png,woff2,webmanifest,mp3,json}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
});
