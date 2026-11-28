import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('./configurazione.json', import.meta.url), 'utf8'));

// base './' = percorsi relativi: il sito funziona in qualunque sottocartella
// (es. https://utente.github.io/nome-repository/) senza configurazioni.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'nome-app-nel-titolo',
      transformIndexHtml: (html: string) => html.replace('<title>Tecnonauti</title>', `<title>${config.nomeApp}</title>`),
    },
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: {
        name: config.nomeApp,
        short_name: config.nomeBreve ?? config.nomeApp,
        description: config.descrizione,
        lang: 'it',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: config.coloreSfondo,
        theme_color: config.coloreTema,
        icons: [
          { src: 'icone/icona-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone/icona-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone/icona-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Tutto il necessario per usare l'app offline.
        globPatterns: ['**/*.{js,css,html,svg,woff2,webp,json,png,ico}'],
        // Le immagini originali (pesanti) e le versioni per LIM si salvano solo quando servono.
        globIgnores: ['immagini/**', 'generato/**/*-1920.webp', 'generato/**/*.{mp3,ogg,m4a,wav}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/(generato|immagini)\//.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'media',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 365 },
              rangeRequests: true,
            },
          },
        ],
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 900,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
} as Parameters<typeof defineConfig>[0]);
