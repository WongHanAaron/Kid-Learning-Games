# Phased Plan: Learning Games Platform

> Slug: `learning-games-platform`
> Source: `001-implementation-design.md`

This plan de-risks the build: Phase 0 proves the six uncertain capabilities with disposable spike tests, then Phases 1–7 build ground-up, each phase shipping tests that make its uncertainties certain. One cumulative E2E test (`tests/e2e/flow.spec.ts`) is started in Phase 2 and extended in every later UI/game phase so it always asserts everything the previous phase proved, plus the new step.

---

## Phase 0 — Feasibility spikes  [x] complete

Six unknowns from the implementation design's open risks and architectural contracts. Each is a minimal, disposable test. All six passed; spike files deleted; learnings recorded in "Closed decisions & learnings".

### Spike 1: Phaser mounts and cleans up inside a React host div

- **Question:** Can a `Phaser.Game` be created into a React-managed `<div>`, run a scene, and be destroyed on unmount without leaks, double-mount errors, or a lingering canvas?
- **Spike test:** `spikes/01-phaser-mount.tsx` — a React component that creates a Phaser game into a ref'd div in `useEffect` and calls `game.destroy(true)` in cleanup; render it, unmount, remount.
- **Asserts:** after unmount the host div has no `<canvas>` child and no Phaser game instance remains; remount creates a fresh, working game (a scene reaches `create`).
- **If it fails:** the React↔Phaser host contract is broken — reconsider `GamePage`'s mount/cleanup strategy (e.g. a dedicated non-React mount node, or a ref-stable host) before Phase 4.

### Spike 2: World→page coordinate mapping under camera + CSS scale

- **Question:** Does a `getEntityPagePoint(id)` that accounts for camera scroll/zoom AND CSS scaling return page coordinates that a real mouse click lands on the entity?
- **Spike test:** `spikes/02-coords.spec.ts` (Playwright) — a minimal Phaser scene with a camera offset and a host div scaled via CSS; expose one entity's world position; compute the page point with the candidate mapping; `page.mouse.click` it.
- **Asserts:** the click registers on the target entity (Phaser input event fires for that object), not a neighbor.
- **If it fails:** the seam's coordinate bridge (the core of agent/E2E testability) is wrong — fix the mapping formula (camera transform × canvas bounding-rect scale) before Phase 3.

### Spike 3: Service worker offline reload on a Vite PWA

- **Question:** After a first online visit, does the Workbox service worker serve the app shell with zero network?
- **Spike test:** `spikes/03-offline.spec.ts` (Playwright) — `vite-plugin-pwa` on a trivial Vite app; visit once, `context.setOffline(true)`, reload.
- **Asserts:** the reload succeeds, the root element renders, and no network request is made for the shell (SW responds from cache).
- **If it fails:** the PWA offline strategy (precache + `navigateFallback`) is misconfigured — fix `vite.config.ts` workbox settings before Phase 5.

### Spike 4: PWA installability with a GitHub Pages subdirectory base

- **Question:** Does a Vite PWA with `base: '/learning-games/'` satisfy Chromium's installability criteria (manifest + SW + offline `start_url`)?
- **Spike test:** `spikes/04-installable.spec.ts` (Playwright) — assert the manifest is fetchable and valid, the SW is registered, and `start_url` resolves and loads offline; optionally capture `beforeinstallprompt`.
- **Asserts:** manifest has `name`/`short_name`/192+512 icons/`start_url`/`display: standalone`; SW registered; `start_url` loads offline.
- **If it fails:** the base/`start_url`/SW-scope triple is mismatched (the #1 documented PWA-on-Pages breakage) — align all three from one constant before Phase 5.

### Spike 5: Playwright drives a Phaser drag-and-drop via the seam

- **Question:** Can Playwright perform a drag (mouse down/move/up) on a Phaser object using seam-provided page coordinates, and have the physics body actually move to the drop target?
- **Spike test:** `spikes/05-drag.spec.ts` (Playwright) — a Phaser scene with a draggable Arcade body and a target zone; read the entity's page point from a seam-like `window.__TEST__` stub; `page.mouse` down/move/up; read final body position.
- **Asserts:** after the drag the body's world position is within tolerance of the target zone.
- **If it fails:** the E2E drag pattern (and thus agent-navigability) is unreliable — adjust drag stepping/velocity or the seam's coordinate output before Phase 4.

### Spike 6: Determinism — seeded RNG + fixed-timestep Arcade physics

- **Question:** Does a seeded PRNG plus a fixed physics timestep produce byte-identical game state across two runs of the same seed?
- **Spike test:** `spikes/06-determinism.ts` — run a minimal Arcade-physics scene twice with the same seed and a fixed timestep; capture a state snapshot (positions, score) after N frames.
- **Asserts:** the two snapshots are deep-equal.
- **If it fails:** determinism (the basis of visual regression and reproducible E2E) is not achievable with the chosen approach — pin the timestep mechanism and RNG injection point before Phase 3.

**Phase 0 exit rule:**
- **All spikes pass** → delete ALL spike tests, record the results in "Closed decisions & learnings" below, and proceed to Phase 1.
- **Any spike fails** → STOP. Do not proceed. Present the developer a list of options, e.g.:
  1. Alternative approach that avoids the failed capability (e.g. different mount strategy, different coordinate formula, different SW strategy).
  2. Reduce scope: drop or defer the affected part (e.g. defer visual regression if determinism is hard; defer offline if SW is hard).
  3. Re-run `discuss-design` with the new constraint.
  4. Accept the risk and proceed anyway — requires explicit sign-off.

---

## Phase 1 — Scaffold  [x] complete

- **Goal:** A runnable Vite + React + TypeScript project with all tooling configured and verified.
- **Depends on:** Phase 0 (all spikes passed).
- **Tasks:**
  - `npm create vite@latest` (React + TS); install `phaser`, `react-router-dom`, `zustand`, `idb`, `vite-plugin-pwa`, `@vite-pwa/assets-generator`; dev: `vitest`, `@testing-library/react`, `@playwright/test`, `eslint`, `prettier`.
  - Create the folder structure from the implementation design (empty dirs + placeholder files).
  - `vite.config.ts` — `base: '/learning-games/'`, `@` alias, VitePWA stub, `manualChunks: { phaser: ['phaser'] }`.
  - `vitest.config.ts`, `playwright.config.ts` (webServer on `npm run preview`, chromium + mobile projects).
  - `index.html`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`, `package.json` scripts.
- **Tests:**
  - A trivial `tests/unit/scaffold.test.ts` asserting the app module imports.
  - `npx vitest` and `npx playwright test` each run a passing placeholder.
- **Exit criteria:** `npm run dev` serves the app; `npm run build` succeeds; `npx vitest` and `npx playwright test` both run green.
- **Uncertainty check:** none new (Spike 1 already proved Phaser can run in this stack).

---

## Phase 2 — Platform shell (browse UI)  [x] complete

- **Goal:** The React shell: registry, routing, and the browse UI (Home / Category / GameCard / CategoryNav), accessible.
- **Depends on:** Phase 1.
- **Tasks:**
  - `src/platform/data/types.ts` — `GameMeta`, `Category`, `SaveData`, `GameSettings`, `GameEvent`.
  - `src/platform/data/registry.ts` — `CATEGORIES` + two stub `GAMES` entries (shape-sort, memory-match) with `load: () => import('@/games/{id}')`.
  - `src/App.tsx` — routes `/` → Home, `/category/:id` → Category, `/games/:id` → Game (Game page is a placeholder for now).
  - `src/platform/pages/Home.tsx`, `Category.tsx` — render category tabs + game-card grid.
  - `src/platform/components/GameCard.tsx`, `CategoryNav.tsx` — accessible (`role="button"`, `aria-label`, `role="navigation"`).
  - `src/platform/styles/global.css`, `theme.css`.
  - **Start the cumulative E2E test** `tests/e2e/flow.spec.ts`.
- **Tests:**
  - `tests/component/Home.test.tsx` — categories render; `GameCard.test.tsx` — click navigates; `CategoryNav.test.tsx` — filtering.
  - `tests/unit/registry.test.ts` — no duplicate ids, valid category refs, `load()` resolves to a module with a default export.
  - `tests/e2e/flow.spec.ts` (v1) — home renders categories and game cards; clicking a category filters the grid; clicking a card navigates to `/games/:id`.
- **Exit criteria:** Browse UI works and is accessible; component + registry + E2E v1 all green.
- **Uncertainty check:** none new.

---

## Phase 3 — Game contract + testability  [x] complete

- **Goal:** The shared game-contract modules that every game and the test infrastructure depend on: types, events, determinism, test seam, BaseScene, audio.
- **Depends on:** Phase 2.
- **Tasks:**
  - `src/games/shared/types.ts` — `GameOptions`, `GameHandle`, `TestSeam`.
  - `src/games/shared/events.ts` — `GameEvent` emitter.
  - `src/games/shared/determinism.ts` — `createSeededRandom`, `parseTestParams`, `DeterminismConfig`.
  - `src/games/shared/test-seam.ts` — `createTestSeam` → `window.__TEST__` (JSON-serializable `state()`, `getEntityPagePoint`, `commands`).
  - `src/games/shared/BaseScene.ts` — common scene: input, audio, resize, seam injection, `onReady`.
  - `src/games/shared/audio.ts` — `AudioManager`.
- **Tests:**
  - `tests/unit/determinism.test.ts` — `createSeededRandom(42)` yields a known sequence; `parseTestParams` reads `?test=1&seed=42`.
  - `tests/unit/test-seam.test.ts` — `getEntityPagePoint` mapping math with a known camera + CSS scale (the Spike 2 formula, now in the real module).
  - **Extend `tests/e2e/flow.spec.ts` (v2)** — after navigating to `/games/:id`, assert `window.__TEST__` exists and `ready` becomes `true` (using a minimal stub game scene that extends `BaseScene`).
- **Exit criteria:** Contract modules exist and are unit-tested; the seam is JSON-serializable and coordinate-accurate; E2E v2 proves the seam is live on a real page.
- **Uncertainty check:** Closes Spike 2 (coordinate mapping) and Spike 6 (determinism) in the real modules. If `test-seam.test.ts` or `determinism.test.ts` can't make their assertions hold, escalate the mapping formula / timestep mechanism to the developer.

---

## Phase 4 — Sample game: Shape Sort  [x] complete

- **Goal:** A fully playable first game (drag shapes into slots, score, win) that exercises the contract end-to-end.
- **Depends on:** Phase 3.
- **Tasks:**
  - `src/games/shape-sort/config.ts` — `Phaser.GameConfig` (Arcade physics).
  - `src/games/shape-sort/scenes/BootScene.ts` — load assets.
  - `src/games/shape-sort/scenes/MenuScene.ts` — "Play" button.
  - `src/games/shape-sort/scenes/PlayScene.ts` — drag shapes into matching slots; score on match; tween back on miss; win when all placed; emit `score`/`save`/`win`.
  - `src/games/shape-sort/index.ts` — `createGame(options)` factory.
  - Wire `GamePage` (`src/platform/pages/Game.tsx`) to the real factory: `loadSave`, `createGame`, `onEvent` routing (score→HUD, save→progress, win→progress, exit→back), `GameShell` + `HUD` components.
  - `src/platform/state/progress.ts` — IndexedDB save/load/recordWin.
  - Register shape-sort in `registry.ts` (replace stub).
- **Tests:**
  - `tests/unit/shape-sort-logic.test.ts` — scoring rules, level generation, match/miss logic.
  - **Extend `tests/e2e/flow.spec.ts` (v3)** — the full cumulative flow: home → category → game → wait `ready` → read `state()` → `getEntityPagePoint('shape-circle')` → mouse drag to `slot-circle` → assert `state().dropped['shape-circle'] === true` and `state().score === 1` → complete all shapes → assert `win` and that progress was saved.
- **Exit criteria:** Shape Sort is fully playable in the browser; unit + cumulative E2E v3 green; a save persists to IndexedDB.
- **Uncertainty check:** Closes Spike 1 (real mount/cleanup in `GamePage`) and Spike 5 (real Playwright drag on a real game). If the E2E drag is flaky, escalate the drag stepping / seam coordinate output before proceeding.

---

## Phase 5 — PWA  [x] complete

- **Goal:** Make the app installable and offline-capable.
- **Depends on:** Phase 4.
- **Tasks:**
  - `vite.config.ts` — full VitePWA config (workbox precache shell, `navigateFallback`, runtime `StaleWhileRevalidate` for game assets, `autoUpdate`).
  - `src/pwa/manifest.ts` — full manifest; shortcuts generated from `registry.ts`.
  - `public/offline.html` — self-contained offline page.
  - `pwa-assets.config.ts` + `@vite-pwa/assets-generator` — generate 192/512/mask/apple-touch icons.
  - `index.html` — meta tags (`theme-color`, `apple-mobile-web-app-*`).
- **Tests:**
  - `tests/pwa/offline.spec.ts` — SW registered; offline reload serves the shell.
  - `tests/pwa/installability.spec.ts` — manifest criteria met (the Spike 4 assertions, now on the real app).
  - `tests/pwa/update.spec.ts` — `autoUpdate` picks up a new version.
  - **Extend `tests/e2e/flow.spec.ts` (v4)** — after the shape-sort win, set offline and reload; assert the game still launches and `ready` becomes true (offline play of a cached game).
- **Exit criteria:** Lighthouse PWA audit passes; offline + installability + update tests green; E2E v4 proves offline play.
- **Uncertainty check:** Closes Spike 3 (offline) and Spike 4 (installability) on the real app. If offline reload or installability fails, escalate the base/`start_url`/SW-scope alignment.

---

## Phase 6 — CI/CD  [x] complete

- **Goal:** Automated test + deploy on GitHub Pages.
- **Depends on:** Phase 5.
- **Tasks:**
  - `.github/workflows/test.yml` — on push/PR: `npm ci` → `test:unit` → `test:component` → `playwright install` → `test:e2e` → `test:pwa` → upload artifacts.
  - `.github/workflows/deploy.yml` — on push to main: `npm ci` → `npm run build` → `upload-pages-artifact` → `deploy-pages`.
  - Enable GitHub Pages on the repo (Settings → Pages → GitHub Actions).
- **Tests:**
  - The full suite (unit + component + E2E + PWA) runs green in CI.
- **Exit criteria:** Push to main → tests run → site deploys; the PWA is live at `https://WongHanAaron.github.io/Kid-Learning-Games/` and passes the PWA tests there.
- **Uncertainty check:** none new; verifies the deployed base matches the local `base` (the Spike 4 concern, now in production).

---

## Phase 7 — Second game: Memory Match + visual regression  [x] complete

- **Goal:** Prove the platform scales to a second game and add visual regression on deterministic frames.
- **Depends on:** Phase 6.
- **Tasks:**
  - `src/games/memory-match/` — `config.ts`, `scenes/` (Boot/Menu/Play: flip cards, match pairs, win), `index.ts` factory, `assets/`.
  - Register memory-match in `registry.ts` (replace stub).
  - `tests/visual/baselines/` + `tests/visual/regression.spec.ts` — screenshot diff on deterministic frames (`?test=1&seed=N`).
- **Tests:**
  - **Extend `tests/e2e/flow.spec.ts` (v5)** — add the memory-match flow: navigate to `/games/memory-match` → wait `ready` → flip two cards via seam coordinates → assert a match reveals the pair → complete the board → assert `win`.
  - `tests/visual/regression.spec.ts` — deterministic-frame screenshots match baselines for both games.
- **Exit criteria:** Both games are fully playable; cumulative E2E v5 (covering browse → shape-sort → memory-match) green; visual regression green; PWA caches both games.
- **Uncertainty check:** Closes the "multiple games in one SW cache" risk (per-game cache names, `maxEntries`). If visual regression is flaky, escalate the determinism frame-locking (Spike 6) before declaring done.

---

## Closed decisions & learnings

- **Phase 0 (2026-12-10): all six spikes passed.** Spike files deleted.
  - **Spike 1 (Phaser↔React mount):** A `Phaser.Game` can be created into a React-managed `<div>` and destroyed on unmount without leaks. **Learning:** use `type: Phaser.CANVAS` (not `AUTO`) in headless/test contexts — WebGL is flaky in headless Chromium. Use delta-based assertions (not absolute counts) because React 18 StrictMode double-invokes effects in dev.
  - **Spike 2 (world→page coordinates):** The mapping `canvasPoint = (world - camera.scroll) / camera.zoom`, then `pagePoint = canvasRect.left + canvasPoint * (canvasRect.width / gameWidth)` is correct — a real mouse click lands on the target entity, not a neighbor. This is the formula `getEntityPagePoint` must use.
  - **Spike 3 (SW offline):** After first visit + SW activation, the app shell serves offline with zero network. **Learning:** confirm the SW is the page's `controller` (via `navigator.serviceWorker.getRegistration().active.state === 'activated'`) before going offline; use `page.reload({ waitUntil: 'commit' })` (not a fresh `goto`) for the offline navigation, with a retry to absorb the rare not-yet-claimed case.
  - **Spike 4 (installability on subdirectory base):** A Vite PWA with `base: '/learning-games/'` satisfies Chromium installability — manifest (name/short_name/192+512 icons/start_url/display:standalone) is valid, SW registers, and `start_url` loads offline. The base/`start_url`/SW-scope triple is aligned.
  - **Spike 5 (Playwright drag):** Playwright can drive a Phaser Arcade body via mouse down/move/up using seam-provided page coordinates. **Learning:** `this.input.dragObject` is not available in Phaser 3.80 — use manual pointer handling (`body.setInteractive()` + `pointerdown`/`pointermove`/`pointerup` moving the body to the pointer). This is the drag pattern the real games will use.
  - **Spike 6 (determinism):** A seeded PRNG (mulberry32) plus a fixed physics timestep produces byte-identical state across two runs of the same seed; a different seed diverges. Determinism is achievable.

- **Phase 1 (2026-12-10): scaffold verified.** Vite+React+TS project builds, lints, and runs; `jsdom` environment configured for component tests; `@vite-pwa/assets-generator` and `playwright` added as dev deps; folder structure + `.gitkeep` placeholders created; `package.json` scripts split into `test:unit`/`test:component`/`test:e2e`/`test:pwa`/`test:visual`.
- **Phase 2 (2026-12-10): browse UI verified.** Registry + router + Home/Category/Game pages + GameCard/CategoryNav render and navigate. **Learnings:** (1) the router `basename` must equal Vite's `base` — use `import.meta.env.BASE_URL` so they stay in sync (the SPA route `/` only matches when served under `/learning-games/`); (2) `GameEvent`/`SaveData`/`GameSettings` live in `src/games/shared/types.ts` (source of truth) and are re-exported by `src/platform/data/types.ts` to avoid a platform↔game import cycle; (3) jsdom needs a `canvas.getContext` stub + RTL `cleanup()` in `tests/setup.ts` because the registry test imports Phaser; (4) the cumulative E2E `tests/e2e/flow.spec.ts` (v1) is the single growing test for the browse flow.
- **Phase 3 (2026-12-10): game contract + testability verified.** `determinism.ts` (mulberry32 + `parseTestParams` + `buildDeterminismConfig`), `test-seam.ts` (`createTestSeam`/`installSeam`/`worldToPagePoint` using the Spike 2 formula), `BaseScene.ts` (installs the seam in `init()`, sets `ready` in `create()`), `audio.ts` (`AudioManager`), `global.d.ts` (`window.__TEST__`). **Learnings:** (1) Phaser's `Phaser.Scene` type does NOT declare `init`/`create` — they are lifecycle hooks Phaser calls, so `BaseScene` defines them without `super.init()`/`super.create()`; (2) **subclasses that override `create()` MUST call `super.create()`** (or the seam's `ready` never flips) — this is a contract for Phase 4/7 game scenes; (3) the seam is always installed (so E2E can observe any game), but `ready`/the `ready` event are gated on `isInteractive()`; (4) the registry unit test's Phaser mock needs `Scene` with `scale`/`cameras` properties because the game modules now extend `BaseScene`; (5) `GamePage` wires the factory with `parseTestParams()` and stores the handle in a ref (Phase 4 will use it for onEvent routing). E2E v2 proves the seam is live on a real page.
- **Phase 4 (2026-12-11): Shape Sort playable end-to-end.** `logic.ts` (pure, unit-tested: `createLevel`/`isMatch`/`computeScore`/`isWin`), `config.ts`, `BootScene`/`MenuScene`/`PlayScene` (drag shapes into slots, score, tween-back on miss, win, emit events), `index.ts` factory, `progress.ts` (IndexedDB via idb), `GameShell`/`HUD` chrome, and `GamePage` onEvent routing (score→HUD, save→IndexedDB, win→overlay+recordWin, exit→back). **Learnings:** (1) **Phaser scene key collision** — passing bare scene classes with no constructor key makes the SceneManager assign every scene the key `'default'`, throwing "Cannot add Scene with duplicate key". Fix: each scene sets its own key via `super('Key')` in its constructor (Phaser's `Settings.create` wraps a string as `{ key }`); `scene.start('Key')` then uses those keys. (2) `BootScene` skips the menu in test mode (`scene.start('Play')`) so E2E drives gameplay deterministically. (3) The seam's `activeScene()` targets the active *interactive* scene so `state()` reflects PlayScene, not the boot/menu scene. E2E v3 (cumulative) proves the full flow: browse → seam live → drag all 3 shapes → score 3 → win → IndexedDB save.
- **Phase 5 (2026-12-11): PWA installable + offline.** `src/pwa/manifest.ts` (registry-driven shortcuts), full VitePWA workbox config (precache shell + `navigateFallback` + runtime `StaleWhileRevalidate` for game assets + `autoUpdate`), iOS meta tags in `index.html`, and `tests/pwa/` (offline, installability, update). **Learnings:** (1) `vite.config.ts` imports `manifest.ts` which uses the `@` alias — but the alias isn't available when Node bundles the config, so `manifest.ts` must use a **relative** import (`../platform/data/registry`); (2) the manifest `display` field needs `as const` to satisfy `Partial<ManifestOptions>`; (3) PWA tests are racy in parallel (shared SW on one origin) — the reliable pattern is to confirm the SW is the page's `controller` (`expect.poll(navigator.serviceWorker.controller)`) **before** going offline, and to use `page.reload({ waitUntil: 'commit' })` for the offline navigation; (4) `expect.poll().not.toBe('')` returns `undefined` for the value — poll a boolean instead. E2E v4 (cumulative) proves offline play of the cached game.
- **Phase 6 (2026-12-11): CI/CD workflows in place.** `.github/workflows/test.yml` (unit → component → e2e → pwa on push/PR) and `.github/workflows/deploy.yml` (build → GitHub Pages on push to main, with `permissions` + `environment: github-pages`). **Learnings:** (1) the pre-existing `ci.yml` was stale from a prior Obsidian-plugin project (referenced `setup-obsidian.sh`, `e2e:headed`, `.node-version`) and would fail on every push — removed it; `lint.yml` (build+lint) was kept as it still works; (2) all npm scripts the workflows reference (`test:unit`, `test:component`, `test:e2e`, `test:pwa`, `build`) exist and run green locally. **Remaining (needs a git remote):** enable GitHub Pages via Settings → Pages → "GitHub Actions" and push to a remote — the deploy job then publishes to `https://<user>.github.io/learning-games/`.
- **Phase 7 (2026-12-11): Memory Match + visual regression.** `memory-match/logic.ts` (pure, unit-tested: `createBoard`/`getOpenCards`/`isMatch`/`countMatched`/`isWin`), `config.ts`, `BootScene`/`MenuScene`/`PlayScene` (flip cards, match pairs, mismatches flip back — instant in test mode), `index.ts` factory; `tests/visual/regression.spec.ts` (deterministic-frame screenshots, `maxDiffPixels: 50`). **Learnings:** (1) scene keys must be unique across the whole game — memory-match uses `MMBoot`/`MMMenu`/`MMPlay` to avoid colliding with shape-sort's `Boot`/`Menu`/`Play` if both ever load in one game; (2) the mismatch flip-back uses `this.options.testMode ? 0 : 800` delay so E2E can assert matches synchronously; (3) Playwright's `snapshotDir` config option appends the test-file-relative `-snapshots` path, so baselines land in `tests/visual/regression.spec.ts-snapshots/` (the default convention) rather than a custom `baselines/` dir — the plan's `baselines/` folder is superseded by this; (4) the `npm run e2e` script runs *all* Playwright specs (e2e + pwa + visual = 6), so the `test:e2e`/`test:pwa`/`test:visual` scripts are the CI-granular variants. E2E v5 (cumulative) now covers browse → shape-sort → offline play → memory-match.

## Escalation log

- (None yet — all Phase 0 uncertainties resolved by passing spikes.)
- **Phase 6 (2026-12-11): no git remote configured.** The repo is local-only (branches `main` + `feature/setup`, no remote). The workflows are written and validated locally, but "enable GitHub Pages" and the first live deploy require a remote. Question to developer: push to a GitHub remote (e.g. `origin`) and enable Pages via Settings → Pages → "GitHub Actions" when ready. No code change needed; this is an environment step.
