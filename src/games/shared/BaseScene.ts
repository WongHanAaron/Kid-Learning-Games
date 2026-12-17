// BaseScene: common Phaser scene base. Every game scene extends this. It owns:
// - reading GameOptions (attached to the game instance by the factory)
// - test-seam injection (once, in test mode) — delegates state/entity lookups
//   to the active scene's getSeamState / getSeamEntityWorld
// - marking the seam ready on the first interactive scene
// - audio hookup
// - resize handling
import Phaser from 'phaser';
import type { GameOptions, TestSeam } from './types';
import { createTestSeam, installSeam, type SeamHooks, type SeamState } from './test-seam';
import { AudioManager } from './audio';

// The factory attaches GameOptions to the game instance so scenes can read it.
export interface GameWithOptions extends Phaser.Game {
  options: GameOptions;
}

export abstract class BaseScene extends Phaser.Scene {
  protected options!: GameOptions;
  protected audio!: AudioManager;
  protected seam: TestSeam | null = null;

  init() {
    const game = this.game as GameWithOptions;
    this.options = game.options;
    this.audio = new AudioManager(this, this.options.settings);

    // The seam is always installed so E2E/agents can observe the game; the
    // `ready` flag and event are gated on test mode.
    if (!this.seam) {
      this.seam = this.buildSeam();
      installSeam(this.seam);
    }
  }

  create() {
    this.scale.on('resize', () => this.onResize());
    // ready is true only after the first interactive frame.
    if (this.seam && this.isInteractive()) {
      this.seam.ready = true;
      this.options.onEvent({ type: 'ready' });
    }
  }

  // Subclasses override: true for scenes that are interactive (menu/play),
  // false for boot/loading scenes.
  protected isInteractive(): boolean {
    return true;
  }

  // Subclasses override: JSON-serializable snapshot of the current state.
  protected abstract getSeamState(): SeamState;

  // Subclasses override: resolve an entity id to its world position.
  protected abstract getSeamEntityWorld(id: string): { x: number; y: number } | null;

  protected onResize(): void {
    // Hook for subclasses that need to re-layout on resize.
  }

  private buildSeam(): TestSeam {
    const game = this.game as GameWithOptions;
    // Target the active interactive scene (e.g. PlayScene) — that's where the
    // real state lives. Falls back to the first active BaseScene.
    const activeScene = (): BaseScene | null => {
      const active = game.scene.getScenes(true) as BaseScene[];
      const interactive = active.find((s) => s instanceof BaseScene && s.isInteractive());
      return interactive ?? active.find((s) => s instanceof BaseScene) ?? null;
    };
    const hooks: SeamHooks = {
      getState: () =>
        activeScene()?.getSeamState() ?? { scene: '', score: 0, level: 0, entities: [] },
      getEntityWorld: (id: string) => activeScene()?.getSeamEntityWorld(id) ?? null,
      getGameSize: () => ({
        width: Number(game.config.width),
        height: Number(game.config.height),
      }),
      getCamera: () => activeScene()?.cameras.main ?? game.scene.keys[0].cameras.main,
      getCanvas: () => game.canvas as HTMLCanvasElement,
      onReset: () => activeScene()?.scene.restart(),
    };
    const seam = createTestSeam(hooks);
    seam.seed = this.options.seed ?? null;
    return seam;
  }
}
