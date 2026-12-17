// Single source of truth for the app's base path. Must equal the GitHub Pages
// subdirectory (= repo name). Both vite.config.ts and the PWA manifest derive
// from this so they can't drift apart (a mismatch is the #1 cause of the PWA
// becoming non-installable — icons/SW served from the wrong path).
export const BASE = '/Kid-Learning-Games';
