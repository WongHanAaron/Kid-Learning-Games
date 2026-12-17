// Memory Match — PlayScene. Flip cards to find pairs; matched pairs stay face-up,
// mismatches flip back. Win when all pairs are found. Emits score/save/win.
import Phaser from 'phaser';
import { BaseScene } from '@/games/shared/BaseScene';
import type { SeamState, SeamEntity } from '@/games/shared/test-seam';
import {
  createBoard,
  getOpenCards,
  isMatch,
  countMatched,
  isWin,
  type CardDef,
} from '../logic';

interface CardObj {
  def: CardDef;
  rect: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
}

export class PlayScene extends BaseScene {
  private cards: CardObj[] = [];
  private level = 1;
  private won = false;
  private resolving = false;

  constructor() {
    super('MMPlay');
  }

  protected isInteractive(): boolean {
    return true;
  }

  create() {
    super.create();
    this.cards = createBoard().cards.map((def) => this.buildCard(def));
    for (const c of this.cards) {
      c.rect.setInteractive();
      c.rect.on('pointerdown', () => this.flip(c));
    }
  }

  private buildCard(def: CardDef): CardObj {
    // Face-down back (gray). The label is hidden until flipped.
    const rect = this.add.rectangle(def.x, def.y, 50, 60, 0x334455).setStrokeStyle(2, 0xffffff);
    const label = this.add
      .text(def.x, def.y, def.face, { fontSize: '28px', color: '#fff' })
      .setOrigin(0.5)
      .setAlpha(0);
    return { def, rect, label };
  }

  private flip(c: CardObj): void {
    if (this.resolving || c.def.matched || c.def.flipped) return;
    c.def.flipped = true;
    c.label.setAlpha(1);
    c.rect.setFillStyle(0x4a90d9);

    const open = getOpenCards(this.cards.map((x) => x.def));
    if (!open) return;
    this.resolving = true;
    const [a, b] = open;
    if (isMatch(a, b)) {
      a.matched = true;
      b.matched = true;
      this.resolving = false;
      this.audio.play('correct');
      const score = countMatched(this.cards.map((x) => x.def)) / 2;
      this.options.onEvent({ type: 'score', value: score });
      this.options.onEvent({
        type: 'save',
        data: { level: this.level, bestScore: score },
      });
      if (isWin(this.cards.map((x) => x.def))) {
        this.won = true;
        this.options.onEvent({ type: 'win', level: this.level });
      }
    } else {
      // Mismatch: flip both back after a short delay (instant in test mode).
      const delay = this.options.testMode ? 0 : 800;
      this.time.delayedCall(delay, () => {
        a.flipped = false;
        b.flipped = false;
        this.cards.find((x) => x.def.id === a.id)!.label.setAlpha(0);
        this.cards.find((x) => x.def.id === b.id)!.label.setAlpha(0);
        this.cards.find((x) => x.def.id === a.id)!.rect.setFillStyle(0x334455);
        this.cards.find((x) => x.def.id === b.id)!.rect.setFillStyle(0x334455);
        this.resolving = false;
      });
    }
  }

  protected getSeamState(): SeamState {
    const entities: SeamEntity[] = this.cards.map((c) => ({
      id: c.def.id,
      type: 'card',
      x: c.def.x,
      y: c.def.y,
      pairId: c.def.pairId,
      face: c.def.face,
      flipped: c.def.flipped,
      matched: c.def.matched,
    }));
    return {
      scene: 'play',
      score: countMatched(this.cards.map((x) => x.def)) / 2,
      level: this.level,
      entities,
      won: this.won,
    };
  }

  protected getSeamEntityWorld(id: string): { x: number; y: number } | null {
    const c = this.cards.find((x) => x.def.id === id);
    return c ? { x: c.def.x, y: c.def.y } : null;
  }
}
