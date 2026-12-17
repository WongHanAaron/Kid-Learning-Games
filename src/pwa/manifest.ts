// PWA manifest data. Shortcuts are generated from the game registry so adding
// a game automatically adds a shortcut. Consumed by vite-plugin-pwa.
// Relative import (not the '@' alias): this file is loaded by vite.config.ts
// at build time, where the alias is not yet available.
import { GAMES } from '../platform/data/registry';
import { BASE } from './base';

export const manifest = {
  name: 'Launchpad Learning',
  short_name: 'LearnGames',
  description: 'A collection of fun educational games for kids',
  start_url: `${BASE}/`,
  display: 'standalone' as const,
  theme_color: '#7c3aed',
  background_color: '#FFFFFF',
  icons: [
    { src: `${BASE}/icons/pwa-192x192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${BASE}/icons/pwa-512x512.png`, sizes: '512x512', type: 'image/png' },
    {
      src: `${BASE}/icons/logo-512.png`,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    { src: `${BASE}/icons/favicon.svg`, sizes: 'any', type: 'image/svg+xml' },
  ],
  shortcuts: GAMES.map((g) => ({
    name: g.title,
    short_name: g.title,
    description: g.description,
    url: `${BASE}/games/${g.id}`,
    icons: [{ src: `${BASE}/icons/pwa-192x192.png`, sizes: '192x192' }],
  })),
};
