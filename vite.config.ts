import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { manifest } from './src/pwa/manifest';

export default defineConfig({
  // MUST match the GitHub Pages subdirectory (= repo name). See
  // https://WongHanAaron.github.io/Kid-Learning-Games/
  base: '/Kid-Learning-Games/',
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
        navigateFallback: '/Kid-Learning-Games/index.html',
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
