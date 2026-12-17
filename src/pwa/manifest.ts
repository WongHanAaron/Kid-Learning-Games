// PWA manifest data. Shortcuts are generated from the game registry so adding
// a game automatically adds a shortcut. Consumed by vite-plugin-pwa.
// Relative import (not the '@' alias): this file is loaded by vite.config.ts
// at build time, where the alias is not yet available.
import { GAMES } from '../platform/data/registry';

// Must match the `base` in vite.config.ts and the GitHub Pages subdirectory.
const BASE = '/Kid-Learning-Games';

export const manifest = {
  name: 'Learning Games',
  short_name: 'LearnGames',
  description: 'A collection of fun educational games for kids',
  start_url: `${BASE}/`,
  display: 'standalone' as const,
  theme_color: '#4A90D9',
  background_color: '#FFFFFF',
  icons: [
    { src: `${BASE}/icons/pwa-192x192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${BASE}/icons/pwa-512x512.png`, sizes: '512x512', type: 'image/png' },
  ],
  shortcuts: GAMES.map((g) => ({
    name: g.title,
    short_name: g.title,
    description: g.description,
    url: `${BASE}/games/${g.id}`,
    icons: [{ src: `${BASE}/icons/pwa-192x192.png`, sizes: '192x192' }],
  })),
};
