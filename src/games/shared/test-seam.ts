// Test seam: the critical platform contract. Creates window.__TEST__ — a
// JSON-serializable observation/mutation interface used by E2E tests, PWA
// tests, and AI agents. Injected by BaseScene, not by individual games.
//
// Rules:
// - Expose IDs + essential fields, NOT raw Phaser objects.
// - state() must be JSON-serializable (no circular refs, no Phaser classes).
// - getEntityPagePoint must account for camera scroll/zoom AND CSS scaling.
// - ready must be true only after the first interactive frame.
import type { TestSeam } from './types';

// Minimal structural camera type (Phaser's namespace type is awkward to import).
export interface CameraLike {
  scrollX: number;
  scrollY: number;
  zoom: number;
}

export interface SeamEntity {
  id: string;
  type: string;
  x: number;
  y: number;
  [key: string]: unknown;
}

export interface SeamState {
  scene: string;
  score: number;
  level: number;
  entities: SeamEntity[];
  [key: string]: unknown;
}

export interface SeamHooks {
  // JSON-serializable snapshot of the current game state.
  getState: () => SeamState;
  // Resolve an entity id to its world position (for coordinate mapping).
  getEntityWorld: (id: string) => { x: number; y: number } | null;
  // Game width/height in world units (the Phaser config size).
  getGameSize: () => { width: number; height: number };
  // The main camera (for scroll/zoom).
  getCamera: () => CameraLike;
  // The canvas element (for CSS-scaled bounding rect).
  getCanvas: () => HTMLCanvasElement;
  // Mutation commands.
  onReset?: () => void;
  onSeed?: (n: number) => void;
  onSkipIntro?: () => void;
}

// World -> page coordinate mapping (validated by Phase 0 Spike 2):
//   canvasPoint = (world - camera.scroll) / camera.zoom
//   pagePoint   = canvasRect.left + canvasPoint * (canvasRect.width / gameWidth)
export function worldToPagePoint(
  world: { x: number; y: number },
  camera: CameraLike,
  canvas: HTMLCanvasElement,
  gameWidth: number,
  gameHeight: number
): { x: number; y: number } {
  const cx = (world.x - camera.scrollX) / camera.zoom;
  const cy = (world.y - camera.scrollY) / camera.zoom;
  const r = canvas.getBoundingClientRect();
  return {
    x: r.left + cx * (r.width / gameWidth),
    y: r.top + cy * (r.height / gameHeight),
  };
}

export function createTestSeam(hooks: SeamHooks): TestSeam {
  const seam: TestSeam = {
    ready: false,
    seed: null,
    sceneKey: null,
    state: () => hooks.getState(),
    getEntityPagePoint: (id: string) => {
      const world = hooks.getEntityWorld(id);
      if (!world) return null;
      const size = hooks.getGameSize();
      return worldToPagePoint(world, hooks.getCamera(), hooks.getCanvas(), size.width, size.height);
    },
    commands: {
      reset: () => hooks.onReset?.(),
      seed: (n: number) => hooks.onSeed?.(n),
      skipIntro: () => hooks.onSkipIntro?.(),
    },
  };
  return seam;
}

// Assign the seam to window.__TEST__ (test mode only).
export function installSeam(seam: TestSeam): void {
  (window as unknown as { __TEST__: TestSeam }).__TEST__ = seam;
}
