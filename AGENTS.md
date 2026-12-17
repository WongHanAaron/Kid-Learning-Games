# AGENTS.md — Operating Manual

Learning Games is a multi-game PWA: a React shell hosting code-split Phaser
games, installable and offline-capable, deployed to GitHub Pages. This file is
the first thing to read. It defines the architecture boundaries, the test
gates, and the invariants that keep the platform working. The design rationale
lives in `specs/learning-games-platform/`; subsystem docs live in `docs/`.

## Commands

```bash
npm run dev          # Vite dev server (no service worker — PWA needs build mode)
npm run build        # tsc typecheck + production bundle (emits SW + manifest)
npm run preview      # serve the built app on :4173 (what E2E/PWA tests run against)
npm run lint         # ESLint
npm test             # Vitest (unit + component)
npm run e2e          # Playwright — ALL specs: tests/e2e + tests/pwa + tests/visual
npm run test:pwa     # just the PWA specs
```

**The gates.** A change is done when all four pass, in this order:
`npm run build` → `npm run lint` → `npm test` → `npm run e2e`.
E2E/PWA tests run against `vite preview` (the built app), not the dev server —
the service worker only exists in build output.

## Architecture map

```
src/
  platform/            # the React "shell" — never knows game internals
    data/registry.ts   # ★ single source of truth: categories + games + lazy loaders
    data/types.ts      # GameMeta/Category; re-exports the shared game types
    pages/            # Home / Category / Game (Game mounts the Phaser game)
    components/       # GameCard, CategoryNav, GameShell, HUD,
                      #   FeaturedCarousel (home banner), GameDetailModal
    state/progress.ts # IndexedDB save/load (idb)
    data/version.ts   # re-exports package.json version for the footer
  games/shared/        # ★ the game contract — every game builds on this
    types.ts          # GameOptions, GameHandle, TestSeam, SaveData, GameSettings, GameEvent
    BaseScene.ts      # common Phaser scene: installs the seam, sets ready, audio, resize
    test-seam.ts      # createTestSeam → window.__TEST__ + world→page coordinate math
    determinism.ts    # seeded RNG, ?test=1&seed=N parsing
    events.ts, audio.ts, global.d.ts
  games/{id}/         # one folder per game: index.ts, config.ts, logic.ts, scenes/, assets/
  pwa/base.ts         # ★ BASE — single source of truth for the base path
  pwa/manifest.ts     # PWA manifest (shortcuts generated from the registry)
tests/
  unit/ component/    # Vitest
  e2e/flow.spec.ts    # ★ the cumulative E2E test (one test, grows over time)
  pwa/ visual/        # Playwright
```

Dependency direction: `platform` → `games/shared` → each `games/{id}`. A game
never imports from `platform` except the re-exported types in
`games/shared/types.ts`.

## The game contract (invariants for adding/changing a game)

A game is a self-contained module the platform loads via the registry. To add
one, copy the shape of `src/games/shape-sort/`:

1. **`logic.ts`** — pure game rules, **no Phaser imports**. This is what the
   unit tests exercise. Keep it here so it's testable without a browser.
2. **`config.ts`** — `createConfig(host, testMode): Phaser.Types.Core.GameConfig`.
   Use `type: Phaser.CANVAS` (WebGL is flaky in headless).
3. **`scenes/`** — each scene extends `BaseScene`.
4. **`index.ts`** — default export `createGame(options): GameHandle`.

**Mandatory invariants** (violating any of these breaks the platform silently):

- **Unique scene keys.** Every scene sets its own key in the constructor:
  `constructor() { super('Play'); }`. Without this, Phaser's SceneManager
  assigns every scene the key `'default'` and throws "duplicate key". Keys must
  be unique across the whole game (prefix per game, e.g. `MMPlay`).
- **`super.create()`.** Any scene that overrides `create()` MUST call
  `super.create()` first — that's where `BaseScene` sets `__TEST__.ready`.
  Forgetting it makes E2E/agents time out waiting for `ready`.
- **Attach options.** The factory must do `game.options = options` (cast to
  `GameWithOptions`) so `BaseScene.init()` can read them.
- **Implement the seam hooks.** Each scene provides `getSeamState(): SeamState`
  (JSON-serializable — no Phaser objects) and
  `getSeamEntityWorld(id): {x,y} | null`. `isInteractive()` returns `false` for
  boot, `true` for menu/play.
- **Skip the menu in test mode.** BootScene starts the play scene directly when
  `this.options.testMode` is set, so E2E drives gameplay deterministically.
- **Register it.** Add one entry to `GAMES` in `platform/data/registry.ts`
  (id, title, category, description, `load: () => import('@/games/{id}')`).
  The PWA shortcut is generated from the registry automatically.

## The test seam + determinism

Every game exposes `window.__TEST__` (installed by `BaseScene`): `state()`
(JSON snapshot), `getEntityPagePoint(id)` (world→page coords, accounting for
camera scroll/zoom **and** CSS scaling — see `test-seam.ts`), and `commands`
(`reset`/`seed`/`skipIntro`). `ready` is `true` only after the first
interactive frame.

Deterministic test mode: `?test=1&seed=N` (parsed by `determinism.ts`). All RNG
goes through the seeded PRNG, so the same seed renders the same frames — this
is what makes E2E and visual regression reproducible.

## The base-path invariant

`src/pwa/base.ts` exports `BASE` (the GitHub Pages subdirectory = repo name).
These all derive from it and must stay in agreement:

- `vite.config.ts` → `base`, `navigateFallback`, runtime-cache `urlPattern`
- `src/pwa/manifest.ts` → `start_url`, shortcut `url`, every icon `src`
- `src/App.tsx` → router `basename` (via `import.meta.env.BASE_URL`)

If the repo is renamed, change `BASE` in **one** place and rebuild. An
unprefixed icon path 404s on the live site and makes the PWA non-installable —
the #1 documented PWA-on-Pages breakage. Enforced by `tests/unit/base-path.test.ts`
and the live check in `docs/pwa.md`.

## Test strategy

- **Cumulative E2E.** `tests/e2e/flow.spec.ts` is ONE test that grows: it
  asserts everything the previous version proved, plus the new step (browse →
  seam → shape-sort → offline → memory-match). **Extend it; never replace it or
  drop earlier assertions.**
- **Unit** covers the pure `logic.ts` files, `determinism`, the seam coordinate
  math, `base-path`, and `registry` integrity.
- **Component** (RTL) covers the browse UI. **PWA** covers offline /
  installability / autoUpdate. **Visual** diffs deterministic-frame screenshots.
- `beforeinstallprompt` is flaky in headless Chromium; the installability test
  falls back to asserting the criteria directly. Don't "fix" it by removing the
  fallback.

## Gotchas (learned the hard way)

- **Card interaction model.** On the home page, clicking a game *card* opens
  the `GameDetailModal` (more info + screenshots); only the **Play** button
  (on the card or in the modal) navigates to `/games/:id`. E2E tests drive the
  Play button (`data-testid="play-{id}"`), not the card.
- `Phaser.Scene`'s type does **not** declare `init`/`create` — they're lifecycle
  hooks Phaser calls. `BaseScene` defines them without `super.init()`; call
  `super.create()` only where the type allows (see the scene-key note above).
- `tests/setup.ts` stubs `HTMLCanvasElement.getContext` and runs RTL `cleanup()`
  — required because the registry test imports Phaser under jsdom.
- `src/pwa/manifest.ts` uses a **relative** import of the registry (not `@`),
  because it's loaded by `vite.config.ts` at build time before the alias exists.
- The registry unit test mocks `phaser` (with `Scene` carrying `scale`/`cameras`)
  so it doesn't pull in the full engine.

## Definition of done

A feature is complete when: the four gates pass; any new game is registered,
playable, and covered by the cumulative E2E test; and the PWA still installs
(run `scripts/pwa-live-check.mjs` against the live site after deploy, or rely on
the post-deploy `pwa-live-check.yml` workflow).
