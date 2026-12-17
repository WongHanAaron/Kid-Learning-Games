# Implementation Design: Learning Games Platform

> Slug: `learning-games-platform`
> Source decision: Multi-game PWA platform — single React app hosting code-split Phaser games, with a mandatory test seam (`window.__TEST__`) and deterministic test mode as the platform contract; key trade-off is one app/one service worker (simpler, one manifest) over a monorepo (only pays off at 20+ games).

## 1. Summary

Build a kid-friendly, installable PWA that hosts multiple 2D Phaser games behind a React shell. Games are self-contained, code-split modules registered in a central registry; the platform never touches game internals. Every game exposes a shared test seam and deterministic test mode (`?test=1&seed=N`), making the whole platform unit-testable, E2E-testable, PWA-testable, and agent-navigable. The outcome: a GitHub Pages site where an AI agent can browse categories, launch a game, read state, perform a drag-and-drop, and verify the result — fully offline after first visit.

## 2. Folder structure

```
learning-games/
├── .github/
│   └── workflows/
│       ├── deploy.yml              (new) — build → GitHub Pages on push to main
│       └── test.yml                (new) — unit + component + E2E + PWA on every push
├── public/
│   ├── icons/                      (new) — pwa-192x192.png, pwa-512x512.png, mask-icon.svg, apple-touch-icon.png (generated)
│   ├── offline.html                (new) — self-contained offline fallback (inline CSS, retry button)
│   └── favicon.ico                 (new)
├── src/
│   ├── main.tsx                    (new) — React root + SW registration
│   ├── App.tsx                     (new) — Router: Home / Category / Game
│   ├── platform/                   (new) — the "shell"
│   │   ├── data/
│   │   │   ├── types.ts            (new) — GameMeta, Category, SaveData, GameSettings, GameEvent
│   │   │   └── registry.ts         (new) — ★ single source of truth: categories + game entries + lazy loaders
│   │   ├── pages/
│   │   │   ├── Home.tsx            (new) — browse by category
│   │   │   ├── Category.tsx        (new) — games in one category
│   │   │   └── Game.tsx            (new) — mounts Phaser game into a host div
│   │   ├── components/
│   │   │   ├── GameCard.tsx        (new) — accessible game tile
│   │   │   ├── CategoryNav.tsx     (new) — category tabs
│   │   │   ├── GameShell.tsx       (new) — canvas host + start/pause/exit chrome
│   │   │   ├── HUD.tsx             (new) — score/lives/timer overlay, aria-live
│   │   │   └── InstallPrompt.tsx   (new) — beforeinstallprompt handler
│   │   ├── state/
│   │   │   ├── progress.ts         (new) — IndexedDB save/load per game id
│   │   │   ├── settings.ts         (new) — sound, difficulty, kid profile
│   │   │   └── store.ts            (new) — Zustand platform store
│   │   └── styles/
│   │       ├── global.css          (new)
│   │       └── theme.css           (new) — kid-friendly palette
│   ├── games/
│   │   ├── shared/                 (new) — reusable Phaser helpers
│   │   │   ├── BaseScene.ts        (new) — common scene: input, audio, resize, seam injection
│   │   │   ├── test-seam.ts        (new) — ★ window.__TEST__ factory
│   │   │   ├── determinism.ts      (new) — ★ seeded RNG, fixed timestep, ?test=1&seed=N parsing
│   │   │   ├── events.ts           (new) — game↔React event bus
│   │   │   ├── audio.ts            (new) — shared audio manager
│   │   │   └── types.ts            (new) — GameOptions, GameHandle, TestSeam
│   │   ├── shape-sort/             (new) — Game 1: drag & drop
│   │   │   ├── index.ts            (new) — ★ factory: createGame(options) → GameHandle
│   │   │   ├── config.ts           (new) — Phaser.GameConfig (Arcade physics)
│   │   │   ├── scenes/
│   │   │   │   ├── BootScene.ts    (new) — asset loading
│   │   │   │   ├── MenuScene.ts    (new) — in-game menu
│   │   │   │   └── PlayScene.ts    (new) — main gameplay
│   │   │   └── assets/             (new) — sprites/, audio/, levels/
│   │   └── memory-match/           (new) — Game 2: card matching (same pattern)
│   │       ├── index.ts            (new)
│   │       ├── config.ts           (new)
│   │       ├── scenes/             (new)
│   │       └── assets/             (new)
│   └── pwa/
│       └── manifest.ts             (new) — manifest data (icons, shortcuts from registry, theme)
├── tests/
│   ├── unit/
│   │   ├── determinism.test.ts     (new) — seeded RNG produces expected sequences
│   │   ├── test-seam.test.ts       (new) — coordinate mapping math
│   │   ├── shape-sort-logic.test.ts (new) — scoring, level generation
│   │   └── registry.test.ts        (new) — registry integrity (no dupes, valid paths)
│   ├── component/
│   │   ├── Home.test.tsx           (new) — browse UI renders categories
│   │   ├── GameCard.test.tsx       (new) — card click navigates to game
│   │   └── CategoryNav.test.tsx    (new) — category filtering
│   ├── e2e/
│   │   ├── smoke.spec.ts           (new) — app loads, game starts, one action works
│   │   ├── shape-sort.spec.ts      (new) — drag & drop flow, win condition
│   │   └── navigation.spec.ts      (new) — browse → category → game → back
│   ├── pwa/
│   │   ├── offline.spec.ts         (new) — SW registered, offline reload works
│   │   ├── installability.spec.ts  (new) — manifest criteria met
│   │   └── update.spec.ts          (new) — autoUpdate picks up new version
│   └── visual/
│       ├── baselines/              (new) — approved screenshots
│       └── regression.spec.ts      (new) — screenshot diff on deterministic frames
├── playwright.config.ts            (new) — webServer, projects, trace, screenshot
├── vitest.config.ts                (new) — unit + component test config
├── vite.config.ts                  (new) — base, VitePWA, manualChunks, aliases
├── pwa-assets.config.ts            (new) — icon generator config
├── index.html                      (new) — HTML shell, manifest link, meta tags
├── tsconfig.json                   (new)
├── eslint.config.js                (new)
├── .prettierrc                     (new)
└── package.json                    (new)
```

## 3. Classes and code to add

### Game contract types — `src/games/shared/types.ts`

**Responsibility:** Defines the platform↔game boundary. The platform depends on these types; games implement them.

**Public surface:**

```ts
export interface GameOptions {
  host: HTMLElement;
  save: SaveData | null;
  settings: GameSettings;
  onEvent: (event: GameEvent) => void;
  testMode?: boolean;
  seed?: number;
}

export interface GameHandle {
  game: Phaser.Game;
  destroy: () => void;
}

// Every game's index.ts exports:
export default function createGame(options: GameOptions): GameHandle;
```

**How other classes call it:**

- `GamePage` (`src/platform/pages/Game.tsx`) calls `createGame(options)` after `meta.load()` resolves — stores the returned `GameHandle` in state and calls `handle.destroy()` on unmount.
- `GameMeta.load` (`src/platform/data/registry.ts`) returns `() => import('@/games/{id}')` — the module's default export is `createGame`.

### Game events — `src/games/shared/events.ts`

**Responsibility:** Typed event bus from game → platform. Games emit; the platform's `GamePage` subscribes via `onEvent`.

**Public surface:**

```ts
export type GameEvent =
  | { type: 'score'; value: number }
  | { type: 'win'; level: number }
  | { type: 'lose'; reason: string }
  | { type: 'exit' }
  | { type: 'save'; data: SaveData }
  | { type: 'ready' };
```

**How other classes call it:**

- `PlayScene` (any game) emits `score`/`save`/`win`/`lose` via the `onEvent` callback passed in `GameOptions`.
- `GamePage` routes `score` → `HUD` update, `save` → `progress.save()`, `win` → `progress.recordWin()`, `exit` → navigate back.

### Test seam — `src/games/shared/test-seam.ts`

**Responsibility:** The critical contract. Creates `window.__TEST__` — a JSON-serializable observation/mutation interface used by E2E tests, PWA tests, and AI agents. Injected by `BaseScene`, not by individual games.

**Public surface:**

```ts
export interface TestSeam {
  ready: boolean;
  seed: number | null;
  sceneKey: string | null;

  // JSON-serializable snapshot of game state
  state(): {
    scene: string;
    score: number;
    level: number;
    entities: Array<{
      id: string;
      type: string;
      x: number;
      y: number;
      [key: string]: unknown;
    }>;
    [key: string]: unknown;
  };

  // World → page coordinate bridge (for click/drag/drop tests)
  getEntityPagePoint(id: string): { x: number; y: number } | null;

  // Mutation commands (for test setup)
  commands: {
    reset: () => void;
    seed: (n: number) => void;
    skipIntro: () => void;
    [key: string]: (...args: unknown[]) => void;
  };
}

export function createTestSeam(game: Phaser.Game, getState: () => unknown): TestSeam;
```

**Rules:**
- Expose IDs + essential fields, NOT raw Phaser objects
- `state()` must be JSON-serializable (no circular refs, no Phaser classes)
- `getEntityPagePoint` must account for camera scroll/zoom AND CSS scaling
- `ready` must be `true` only after the first interactive frame
- The seam is injected by `BaseScene`, not by individual games

**How other classes call it:**

- `BaseScene` calls `createTestSeam(game, getState)` in `create()` when `testMode` is true; assigns result to `window.__TEST__`.
- E2E tests (`tests/e2e/*.spec.ts`) call `window.__TEST__.state()`, `getEntityPagePoint()`, and `commands.*` via `page.evaluate`.
- PWA tests (`tests/pwa/*.spec.ts`) wait on `window.__TEST__.ready` before simulating offline.

### Determinism — `src/games/shared/determinism.ts`

**Responsibility:** Makes canvas games testable: seeded RNG, fixed timestep, locked DPR, test-param parsing.

**Public surface:**

```ts
export interface DeterminismConfig {
  testMode: boolean;
  seed: number;
  fixedTimestep: boolean;   // physics on fixed 60Hz
  lockedDPR: number;        // devicePixelRatio override
  animationsDisabled: boolean;
}

export function createSeededRandom(seed: number): () => number;
export function parseTestParams(): { testMode: boolean; seed: number };
```

In test mode:
- All RNG calls go through the seeded PRNG
- Physics uses a fixed timestep (no variable dt)
- DPR is locked to 1
- Tweens/animations are stepped manually or disabled
- Asset loading is awaited before `ready = true`

**How other classes call it:**

- `GamePage` calls `parseTestParams()` to populate `GameOptions.testMode`/`seed`.
- `BaseScene` calls `createSeededRandom(seed)` and hands the PRNG to game scenes; applies `lockedDPR` to the Phaser config.
- Unit tests (`tests/unit/determinism.test.ts`) assert `createSeededRandom(42)` produces a known sequence.

### BaseScene — `src/games/shared/BaseScene.ts`

**Responsibility:** Common Phaser scene base: input handling, audio hookup, resize, and test-seam injection. Every game scene extends this.

**Public surface:**

```ts
export abstract class BaseScene extends Phaser.Scene {
  protected options: GameOptions;   // attached to the game instance by the factory
  protected audio: AudioManager;
  protected seam: TestSeam | null;

  // Lifecycle (Phaser calls these; the base installs the seam in init() and
  // sets ready in create()). Subclasses that override create() MUST call
  // super.create().
  init(): void;
  create(): void;

  protected isInteractive(): boolean;  // true for menu/play, false for boot
  protected abstract getSeamState(): SeamState;
  protected abstract getSeamEntityWorld(id: string): { x: number; y: number } | null;
  protected onResize(): void;
}
```

**How other classes call it:**

- `BootScene`/`MenuScene`/`PlayScene` (per game) extend `BaseScene` and implement the abstract `getSeamState()` / `getSeamEntityWorld()` hooks.
- `BaseScene.init()` installs the seam (via `createTestSeam` from `test-seam.ts`) and `BaseScene.create()` sets `ready = true` on the first interactive scene.
- **Contract 1:** any game scene that overrides `create()` MUST call `super.create()`, or the seam's `ready` flag never flips and E2E/agents time out waiting for it.
- **Contract 2:** every scene MUST set a unique key via `super('Key')` in its constructor. Passing bare scene classes with no key makes Phaser's SceneManager assign every scene the key `'default'`, which throws "Cannot add Scene with duplicate key". `scene.start('Key')` references use these constructor keys.

### Audio manager — `src/games/shared/audio.ts`

**Responsibility:** Shared audio: load, play, volume control tied to platform settings.

**Public surface:**

```ts
export class AudioManager {
  constructor(scene: Phaser.Scene, settings: GameSettings);
  play(name: string): void;
  setVolume(v: number): void;
}
```

**How other classes call it:**

- `BaseScene` constructs one `AudioManager` per scene; game scenes call `play('correct')` etc.

### Registry — `src/platform/data/registry.ts`

**Responsibility:** Single source of truth for all games and categories. Drives browse UI, PWA shortcuts, and test discovery. Adding a game = new folder + one entry here.

**Public surface:**

```ts
import type { GameMeta, Category } from './types';

export const CATEGORIES: Category[];
export const GAMES: GameMeta[];

export function getGamesByCategory(categoryId: string): GameMeta[];
export function getGameById(id: string): GameMeta | undefined;
```

`GameMeta` (in `types.ts`):

```ts
export interface GameMeta {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: string;
  load: () => Promise<{ default: (options: GameOptions) => GameHandle }>;
}
```

**How other classes call it:**

- `Home`/`Category` pages call `getGamesByCategory` to render cards.
- `GamePage` calls `getGameById` to resolve the lazy loader.
- `manifest.ts` maps `GAMES` to PWA shortcuts.
- `tests/unit/registry.test.ts` asserts no duplicate ids, valid category refs, and that `load()` resolves to a module with a default export.

### Platform pages — `src/platform/pages/*.tsx`

**Responsibility:** React shell. `Home` = category grid; `Category` = filtered game list; `Game` = Phaser host.

**Public surface:**

```tsx
// Game.tsx
export function GamePage(): JSX.Element;
// - resolves meta via getGameById(useParams().gameId)
// - lazy-loads module, calls createGame({host, save, settings, onEvent, testMode, seed})
// - renders <GameShell><div ref={hostRef} role="application" aria-label={meta.title}/></GameShell>
// - onEvent routes: score→HUD, save→progress, win→progress, exit→navigate(-1)
// - cleanup: cancelled flag + handle.destroy() on unmount

// Home.tsx
export function HomePage(): JSX.Element;
// - renders CATEGORIES as tabs (CategoryNav) + GAMES as GameCard grid

// Category.tsx
export function CategoryPage(): JSX.Element;
// - renders getGamesByCategory(param) as GameCard grid
```

**How other classes call it:**

- `App.tsx` routes: `/` → `HomePage`, `/category/:id` → `CategoryPage`, `/games/:id` → `GamePage`.
- `GameCard` navigates to `/games/:id` on click.

### Platform components — `src/platform/components/*.tsx`

**Responsibility:** Accessible UI chrome.

**Public surface:**

```tsx
export function GameCard({ meta }: { meta: GameMeta }): JSX.Element;
// role="button", aria-label={meta.title}, onClick → navigate

export function CategoryNav({ active, onSelect }): JSX.Element;
// role="navigation", tabs for CATEGORIES

export function GameShell({ children, onExit, onPause }): JSX.Element;
// wraps canvas host; focus trap; exit/pause buttons

export function HUD({ score, level, lives }): JSX.Element;
// aria-live="polite" on score updates

export function InstallPrompt(): JSX.Element;
// listens for beforeinstallprompt, shows install button
```

### Platform state — `src/platform/state/*.ts`

**Responsibility:** Persistence and platform-level state.

**Public surface:**

```ts
// progress.ts — IndexedDB via idb
export async function loadSave(gameId: string): Promise<SaveData | null>;
export async function save(gameId: string, data: SaveData): Promise<void>;
export async function recordWin(gameId: string, level: number): Promise<void>;

// settings.ts
export interface GameSettings { sound: boolean; difficulty: 'easy' | 'normal'; kidProfile: string; }
export async function loadSettings(): Promise<GameSettings>;
export async function saveSettings(s: GameSettings): Promise<void>;

// store.ts — Zustand
export const usePlatformStore: UseBoundStore<{
  currentGame: string | null;
  settings: GameSettings;
  setCurrentGame: (id: string) => void;
  setSettings: (s: GameSettings) => void;
}>;
```

**How other classes call it:**

- `GamePage` calls `loadSave(meta.id)` before `createGame`; routes `save`/`win` events to `progress.save`/`recordWin`.
- `GameShell` reads `usePlatformStore` for settings.

### PWA manifest — `src/pwa/manifest.ts`

**Responsibility:** Manifest data; shortcuts generated from the registry.

**Public surface:**

```ts
export const manifest: PWAManifest;
// name, short_name, description, start_url: '/Kid-Learning-Games/',
// display: 'standalone', theme_color, background_color,
// icons: [192, 512], shortcuts: GAMES.map(g => ({name: g.title, url: `/Kid-Learning-Games/games/${g.id}`}))
```

### Vite + PWA config — `vite.config.ts`

**Responsibility:** Build config: base path, aliases, VitePWA (Workbox), manual chunks.

**Key settings:**
- `base: '/Kid-Learning-Games/'` — MUST match GitHub Pages subdirectory (= repo name)
- `resolve.alias: { '@': path.resolve(__dirname, 'src') }`
- `VitePWA({ registerType: 'autoUpdate', manifest, workbox: { globPatterns, navigateFallback: '/Kid-Learning-Games/index.html', runtimeCaching: [game assets → StaleWhileRevalidate, cacheName 'game-assets', maxEntries 200, maxAge 30d] } })`
- `build.rollupOptions.output.manualChunks: { phaser: ['phaser'] }`

### CI workflows — `.github/workflows/*.yml`

**Responsibility:** Automated test + deploy.

- `test.yml`: on push/PR → `npm ci` → `test:unit` → `test:component` → `playwright install` → `test:e2e` → `test:pwa` → upload artifacts.
- `deploy.yml`: on push to main → `npm ci` → `npm run build` → `upload-pages-artifact` → `deploy-pages`.

## 4. Functional / behavioral flows

### Flow: Game launch (browse → play)

**Control flow:**

```mermaid
flowchart TD
    A[User navigates to /games/:id] --> B{Game id in registry?}
    B -- no --> C[Render not-found state]
    B -- yes --> D[React lazy loads game module]
    D --> E{Module load ok?}
    E -- no --> F[Show error + retry button]
    E -- yes --> G[createGame builds Phaser game]
    G --> H[BootScene loads assets]
    H --> I[MenuScene shown]
    I --> J[First interactive frame: ready flag set]
    J --> K[GameShell chrome active: pause/exit]
```

**Sequence:**

```mermaid
sequenceDiagram
    participant U as User
    participant R as React GamePage
    participant G as createGame
    participant B as BootScene
    participant M as MenuScene
    participant S as window.__TEST__
    U->>R: click GameCard
    R->>R: getGameById, lazy import
    R->>G: createGame(options)
    G->>B: start BootScene
    B->>B: load assets
    B->>M: start MenuScene
    M->>S: init() installs seam, create() sets ready=true
    M-->>R: emit ready event
    R->>R: enable GameShell chrome
```

### Flow: Drag-and-drop scoring (shape-sort)

**Control flow:**

```mermaid
flowchart TD
    A[Mouse down on shape] --> B{Shape is draggable?}
    B -- no --> C[Ignore]
    B -- yes --> D[Track drag]
    D --> E[Mouse up]
    E --> F{Over matching slot?}
    F -- yes --> G[Score +1, mark dropped]
    G --> H{All shapes dropped?}
    H -- yes --> I[Emit win, save progress]
    H -- no --> J[Continue play]
    F -- no --> K[Tween shape back to origin]
```

**Sequence:**

```mermaid
sequenceDiagram
    participant T as E2E test
    participant S as window.__TEST__
    participant P as PlayScene
    participant E as events bus
    participant R as React HUD
    T->>S: getEntityPagePoint(shape-circle)
    S-->>T: page coords
    T->>P: mouse down, move, up
    P->>P: overlap check vs slot
    alt match
        P->>P: score plus 1, mark dropped
        P->>E: emit score event
        E->>R: onEvent updates HUD aria-live
        P->>E: emit save event
    else no match
        P->>P: tween shape back to origin
    end
    T->>S: state()
    S-->>T: score and dropped map
```

### Flow: PWA offline behavior

**Control flow:**

```mermaid
flowchart TD
    A[First visit: online] --> B[SW precaches shell + offline.html]
    B --> C[Game assets cached on first play]
    D[Subsequent visit] --> E{Network available?}
    E -- yes --> F[SW serves cached, updates in background]
    E -- no --> G[SW serves from cache]
    G --> H{Route matches cached game?}
    H -- yes --> I[Game loads offline]
    H -- no --> J[navigateFallback to index.html]
    J --> K{Shell cached?}
    K -- no --> L[offline.html with retry button]
```

**Sequence:**

```mermaid
sequenceDiagram
    participant B as Browser
    participant SW as Service Worker
    participant Cache as Workbox cache
    B->>SW: navigation request
    SW->>Cache: lookup shell
    alt cached
        Cache-->>SW: index.html
        SW-->>B: serve shell
        B->>SW: game asset request
        SW->>Cache: StaleWhileRevalidate
        Cache-->>SW: asset
        SW-->>B: serve asset
    else not cached
        SW-->>B: offline.html
    end
```

### Flow: Save/progress persistence

**Control flow:**

```mermaid
flowchart TD
    A[Game emits save event] --> B[progress.save writes to IndexedDB]
    B --> C{Write ok?}
    C -- yes --> D[Continue]
    C -- no --> E[Log warning, retry next save]
    F[Game emits win event] --> G[progress.recordWin updates level + best score]
    G --> H[GamePage shows win overlay]
```

**Sequence:**

```mermaid
sequenceDiagram
    participant G as PlayScene
    participant E as events bus
    participant P as progress.ts
    participant DB as IndexedDB
    G->>E: emit save event with data
    E->>P: onEvent handler
    P->>DB: put(gameId, saveData)
    Note over DB: persisted for offline resume
    G->>E: emit win event with level
    E->>P: onEvent handler
    P->>DB: update progress level and best score
```

## 5. UI changes

### Story: As a kid, I want to browse games by category, so that I can find something fun to play

**Acceptance criteria:**
- Home page shows category tabs (Puzzles, Memory, Math, Creativity)
- Clicking a category filters the game grid
- Each game card shows icon, title, and one-line description
- Cards are keyboard-focusable and announce via `aria-label`

**UI:**

```
+--------------------------------------------------------------+
|  Learning Games                    [Install]  [Settings]     |
+--------------------------------------------------------------+
|  [Puzzles] [Memory] [Math] [Creativity]                      |
+--------------------------------------------------------------+
|  +----------------+  +----------------+  +----------------+  |
|  |   (icon)       |  |   (icon)       |  |   (icon)       |  |
|  |  Shape Sort    |  |  Memory Match  |  |  ...           |  |
|  |  Drag shapes   |  |  Flip cards    |  |                 |  |
|  |  into slots    |  |  find pairs    |  |                 |  |
|  +----------------+  +----------------+  +----------------+  |
+--------------------------------------------------------------+
State: populated (2+ games registered)
```

### Story: As a kid, I want to play a game and see my score, so that I know how I'm doing

**Acceptance criteria:**
- Game page mounts the Phaser canvas with start/pause/exit chrome
- Score updates in an `aria-live` HUD overlay
- Winning shows a celebration overlay with "Play again" / "Back"
- Exiting returns to the category page

**UI:**

```
+--------------------------------------------------------------+
|  [Exit]  Shape Sort          Score: 3   Level: 1   [Pause]   |
+--------------------------------------------------------------+
|                                                              |
|              +----------------------------------+            |
|              |        Phaser canvas           |            |
|              |   (role="application")         |            |
|              |                                |            |
|              |   [shape]  [shape]  [shape]    |            |
|              |   [slot]   [slot]   [slot]     |            |
|              +----------------------------------+            |
|                                                              |
+--------------------------------------------------------------+
State: in-play, score populated
```

### Story: As a developer/agent, I want to observe and drive the game via a test seam, so that I can test and debug without human interaction

**Acceptance criteria:**
- `?test=1&seed=N` enables deterministic mode (seeded RNG, fixed timestep, locked DPR)
- `window.__TEST__` exposes `state()`, `getEntityPagePoint(id)`, and `commands`
- `state()` is JSON-serializable
- `ready` is `true` only after the first interactive frame
- An agent can: load page → wait for ready → read state → get entity coords → perform drag → verify score

**UI:**

```
No visible UI change. The seam is a programmatic contract on window.__TEST__.
State: test mode active (?test=1&seed=42)
```

## 6. Out of scope

- Multiplayer / real-time networking
- 3D graphics
- Native app store packaging (PWABuilder can do this later)
- User accounts / auth (kid profiles are local-only)
- Monorepo structure (single app until 20+ games or multiple teams)
- Custom domain (base becomes `/` + CNAME later)
- Matter.js physics (opt-in per game; Arcade is the default)

## 7. Open risks

| Risk | Impact | Mitigation |
|---|---|---|
| SW scope / base mismatch on GitHub Pages | PWA broken, offline fails | All three (base, start_url, SW scope) set from one constant; PWA test verifies |
| Canvas coordinate mapping wrong | Click/drag tests flake | `getEntityPagePoint` unit-tested with known camera + CSS scale; integration test in E2E |
| Phaser version breaking changes | Game breaks on upgrade | Pin version; upgrade deliberately, run full test suite |
| Large game assets bloat PWA | Slow install, storage pressure | Compress audio (OGG/MP3), use sprite sheets, lazy-load per level |
| GitHub Pages 429 rate limits | SW update fails | Workbox `StaleWhileRevalidate` + retry logic; monitor in CI |
| iOS Safari PWA quirks | Install/standalone issues | Test on real device; `apple-mobile-web-app-*` meta tags |
| Multiple games in one SW cache | Cache eviction, stale assets | Per-game cache names; `maxEntries` limits; `autoUpdate` |
