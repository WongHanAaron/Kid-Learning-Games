import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { manifest } from './src/pwa/manifest';
import { BASE } from './src/pwa/base';

export default defineConfig({
  // MUST match the GitHub Pages subdirectory (= repo name). Single source of
  // truth in src/pwa/base.ts — the manifest and navigateFallback derive from
  // the same constant so they can't drift apart.
  base: `${BASE}/`,
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'offline.html'],
      manifest,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: `${BASE}/index.html`,
        runtimeCaching: [
          {
            // Game assets: cache on first play, update in background.
            urlPattern: /\/Kid-Learning-Games\/games\/.*/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'game-assets',
              expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'],
        },
      },
    },
  },
});
