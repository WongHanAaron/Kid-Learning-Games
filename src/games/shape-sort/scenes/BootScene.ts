// BootScene: loads assets and hands off to the menu. Shape Sort draws its
// shapes programmatically (no external sprite files), so boot is minimal.
import { BaseScene } from '@/games/shared/BaseScene';
import type { SeamState } from '@/games/shared/test-seam';

export class BootScene extends BaseScene {
  constructor() {
    super('Boot');
  }
  protected isInteractive(): boolean {
    return false;
  }

  create() {
    super.create();
    // In test mode skip the menu and go straight to gameplay (deterministic).
    this.scene.start(this.options.testMode ? 'Play' : 'Menu');
  }

  protected getSeamState(): SeamState {
    return { scene: 'boot', score: 0, level: 1, entities: [] };
  }
  protected getSeamEntityWorld(id: string): { x: number; y: number } | null {
    return id ? { x: 0, y: 0 } : null;
  }
}
