# PWA Installability

The app is installable as a PWA and works offline after first visit. This doc
describes the contract that keeps it that way, and the automated checks that
enforce it.

## The installability contract

Chromium only offers to install when **all** of these hold at once:

| Requirement | Where it lives |
|---|---|
| HTTPS | GitHub Pages (always) |
| Manifest with `name`, `short_name`, `display: standalone`, `start_url` | `src/pwa/manifest.ts` |
| Loadable 192px + 512px icons | `public/icons/` |
| Registered service worker | `vite-plugin-pwa` (emits `sw.js` + `registerSW.js`) |
| `start_url` loads offline | Workbox precache + `navigateFallback` |

## The base-path invariant

The #1 way this breaks on GitHub Pages is a **base-path mismatch**. Three
values must all equal the repo name:

- Vite `base` (`vite.config.ts`)
- Manifest `start_url` / `scope` (`src/pwa/manifest.ts`)
- Workbox `navigateFallback` (`vite.config.ts`)

They are all derived from a single constant, `BASE` in `src/pwa/base.ts`, so
they cannot drift apart. If you rename the repo, change `BASE` in one place and
rebuild.

```ts
// src/pwa/base.ts
export const BASE = '/Kid-Learning-Games';
```

The router `basename` also tracks this via `import.meta.env.BASE_URL`
(`src/App.tsx`), so client-side routes resolve under the same subdirectory.

## Automated checks

| Check | Location | Runs |
|---|---|---|
| Base-path consistency (source + built manifest) | `tests/unit/base-path.test.ts` | every push (unit) |
| Manifest valid + all icon URLs load | `tests/pwa/installability.spec.ts` | every push (PWA) |
| `beforeinstallprompt` / criteria fallback | `tests/pwa/installability.spec.ts` | every push (PWA) |
| Offline shell reload | `tests/pwa/offline.spec.ts` | every push (PWA) |
| **Live site** manifest + icons + SW + start_url | `scripts/pwa-live-check.mjs` | post-deploy + daily |

The live check is the one that catches a bad deploy: it fetches the *published*
`manifest.webmanifest`, asserts every icon URL returns 200, and confirms
`sw.js` and `start_url` are reachable. See
[implementation/pwa-live-check.md](implementation/pwa-live-check.md).

## Manual verification

```bash
# bash / zsh
SITE_URL=https://WongHanAaron.github.io/Kid-Learning-Games/ \
BASE=/Kid-Learning-Games \
node scripts/pwa-live-check.mjs
```

```powershell
# PowerShell
$env:SITE_URL="https://WongHanAaron.github.io/Kid-Learning-Games/"
$env:BASE="/Kid-Learning-Games"
node scripts/pwa-live-check.mjs
```

Or in a browser: DevTools → Lighthouse → PWA, or look for the install icon in
the address bar after the service worker activates.

## Adding a game

Register it in `src/platform/data/registry.ts`. Its PWA shortcut is generated
automatically from the registry — no manifest edit needed.
