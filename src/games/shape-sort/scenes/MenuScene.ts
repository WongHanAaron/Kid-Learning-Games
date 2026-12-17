// MenuScene: in-game menu with a Play button that starts the PlayScene.
import { BaseScene } from '@/games/shared/BaseScene';
import type { SeamState } from '@/games/shared/test-seam';

export class MenuScene extends BaseScene {
  constructor() {
    super('Menu');
  }
  protected isInteractive(): boolean {
    return true;
  }

  create() {
    super.create();
    this.add
      .text(160, 80, 'Shape Sort', { fontSize: '24px', color: '#fff' })
      .setOrigin(0.5);
    const play = this.add
      .text(160, 140, 'Play', {
        fontSize: '20px',
        color: '#000',
        backgroundColor: '#ffcc00',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    play.on('pointerdown', () => {
      this.scene.start('Play');
    });
  }

  protected getSeamState(): SeamState {
    return { scene: 'menu', score: 0, level: 1, entities: [] };
  }
  protected getSeamEntityWorld(id: string): { x: number; y: number } | null {
    return id ? { x: 0, y: 0 } : null;
  }
}
