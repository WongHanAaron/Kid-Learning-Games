# Learning Games

A multi-game PWA for kids: a React shell hosting code-split Phaser 2D games,
installable and offline-capable, deployed to GitHub Pages.

**Live:** https://WongHanAaron.github.io/Kid-Learning-Games/

## Quick start

```bash
npm install
npm run dev        # dev server at http://localhost:5173/Kid-Learning-Games/
npm test           # unit + component tests
npm run e2e        # all Playwright specs (e2e + pwa + visual)
npm run build      # production build
```

## Extending the project

**Read [`AGENTS.md`](AGENTS.md) first.** It's the operating manual: architecture
map, the game contract (invariants every game must follow), the base-path
invariant, test strategy, and gotchas.

To add a new game: copy the structure of `src/games/shape-sort/`, implement the
contract, register it in `src/platform/data/registry.ts`, and extend the
cumulative E2E test in `tests/e2e/flow.spec.ts`.

## Documentation

| Doc | Purpose |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Operating manual for agents and developers |
| [`docs/pwa.md`](docs/pwa.md) | PWA installability contract + automated checks |
| [`docs/implementation/`](docs/implementation/) | Per-file implementation docs |
| [`specs/learning-games-platform/`](specs/learning-games-platform/) | Design rationale + phased build plan |

## Tech stack

React 18 · Phaser 3 · TypeScript · Vite · vite-plugin-pwa (Workbox) ·
Zustand · IndexedDB (idb) · Vitest · Playwright · GitHub Actions
