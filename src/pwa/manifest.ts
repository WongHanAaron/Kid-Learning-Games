// PWA manifest data. Shortcuts are generated from the game registry so adding
// a game automatically adds a shortcut. Consumed by vite-plugin-pwa.
// Relative import (not the '@' alias): this file is loaded by vite.config.ts
// at build time, where the alias is not yet available.
import { GAMES } from '../platform/data/registry';

export const manifest = {
  name: 'Learning Games',
  short_name: 'LearnGames',
  description: 'A collection of fun educational games for kids',
  start_url: '/Kid-Learning-Games/',
  display: 'standalone' as const,
  theme_color: '#4A90D9',
  background_color: '#FFFFFF',
  icons: [
    { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
  ],
  shortcuts: GAMES.map((g) => ({
    name: g.title,
    short_name: g.title,
    description: g.description,
    url: `/Kid-Learning-Games/games/${g.id}`,
    icons: [{ src: '/icons/pwa-192x192.png', sizes: '192x192' }],
  })),
};
