// Memory Match — BootScene. Hands off to menu (or straight to play in test mode).
import { BaseScene } from '@/games/shared/BaseScene';
import type { SeamState } from '@/games/shared/test-seam';

export class BootScene extends BaseScene {
  constructor() {
    super('MMBoot');
  }
  protected isInteractive(): boolean {
    return false;
  }
  create() {
    super.create();
    this.scene.start(this.options.testMode ? 'MMPlay' : 'MMMenu');
  }
  protected getSeamState(): SeamState {
    return { scene: 'boot', score: 0, level: 1, entities: [] };
  }
  protected getSeamEntityWorld(id: string): { x: number; y: number } | null {
    return id ? { x: 0, y: 0 } : null;
  }
}
