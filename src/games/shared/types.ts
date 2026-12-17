// Shared game-contract types. The platform registry and every game depend on
// these. Phase 3 adds the behavioral modules (events, determinism, test-seam
// factory, BaseScene, audio) that implement around these types.
import type Phaser from 'phaser';

export interface SaveData {
  level: number;
  bestScore: number;
  [key: string]: unknown;
}

export interface GameSettings {
  sound: boolean;
  difficulty: 'easy' | 'normal';
  kidProfile: string;
}

// Game -> platform events. Source of truth lives here; the platform re-exports.
export type GameEvent =
  | { type: 'score'; value: number }
  | { type: 'win'; level: number }
  | { type: 'lose'; reason: string }
  | { type: 'exit' }
  | { type: 'save'; data: SaveData }
  | { type: 'ready' };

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

export interface TestSeam {
  ready: boolean;
  seed: number | null;
  sceneKey: string | null;

  // JSON-serializable snapshot of game state.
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

  // World -> page coordinate bridge (for click/drag/drop tests).
  getEntityPagePoint(id: string): { x: number; y: number } | null;

  // Mutation commands (for test setup).
  commands: {
    reset: () => void;
    seed: (n: number) => void;
    skipIntro: () => void;
    [key: string]: ((...args: unknown[]) => void) | (() => void) | ((n: number) => void);
  };
}
