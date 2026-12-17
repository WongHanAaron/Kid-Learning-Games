// PlayScene: main gameplay. Drag shapes into matching slots; score on match,
// tween back on miss, win when all placed. Emits score/save/win events.
import Phaser from 'phaser';
import { BaseScene } from '@/games/shared/BaseScene';
import type { SeamState, SeamEntity } from '@/games/shared/test-seam';
import {
  createLevel,
  isMatch,
  computeScore,
  isWin,
  type ShapeDef,
  type SlotDef,
} from '../logic';

interface ShapeObj {
  def: ShapeDef;
  obj: Phaser.GameObjects.Shape;
}

export class PlayScene extends BaseScene {
  private shapes: ShapeObj[] = [];
  private slots: SlotDef[] = [];
  private level = 1;
  private dragging: ShapeObj | null = null;
  private won = false;

  constructor() {
    super('Play');
  }

  protected isInteractive(): boolean {
    return true;
  }

  create() {
    super.create();
    const levelDef = createLevel(this.level);
    this.slots = levelDef.slots;
    this.shapes = levelDef.shapes.map((def) => ({
      def,
      obj: this.drawShape(def),
    }));

    // Draw slots.
    for (const slot of this.slots) {
      this.add
        .rectangle(slot.x, slot.y, 44, 44, 0xffffff, 0.25)
        .setStrokeStyle(2, 0xffffff)
        .setDepth(0);
    }

    // Manual drag (Spike 5 pattern): move the shape with the pointer.
    for (const s of this.shapes) {
      s.obj.setInteractive();
      s.obj.on('pointerdown', () => {
        this.dragging = s;
        s.obj.setDepth(2);
      });
    }
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.dragging) {
        this.dragging.def.x = p.x;
        this.dragging.def.y = p.y;
        this.dragging.obj.setPosition(p.x, p.y);
      }
    });
    this.input.on('pointerup', () => {
      if (!this.dragging) return;
      const s = this.dragging;
      this.dragging = null;
      s.obj.setDepth(1);
      this.resolveDrop(s);
    });
  }

  private drawShape(def: ShapeDef): Phaser.GameObjects.Shape {
    const color = 0xffcc00;
    let shape: Phaser.GameObjects.Shape;
    if (def.type === 'circle') {
      shape = this.add.circle(def.x, def.y, 18, color);
    } else if (def.type === 'triangle') {
      shape = this.add.triangle(def.x, def.y, 0, -18, 18, 14, -18, 14, color);
    } else {
      shape = this.add.rectangle(def.x, def.y, 32, 32, color);
    }
    shape.setStrokeStyle(2, 0x000000);
    shape.setDepth(1);
    return shape;
  }

  private resolveDrop(s: ShapeObj): void {
    const slot = this.slots.find((sl) => isMatch(s.def, sl));
    if (slot) {
      s.def.dropped = true;
      s.def.x = slot.x;
      s.def.y = slot.y;
      s.obj.setPosition(slot.x, slot.y);
      s.obj.setInteractive(false);
      this.audio.play('correct');
      this.options.onEvent({ type: 'score', value: computeScore(this.shapes.map((x) => x.def)) });
      this.options.onEvent({
        type: 'save',
        data: { level: this.level, bestScore: computeScore(this.shapes.map((x) => x.def)) },
      });
      if (isWin(this.shapes.map((x) => x.def))) {
        this.won = true;
        this.options.onEvent({ type: 'win', level: this.level });
      }
    } else {
      // Tween back to origin.
      this.tweens.add({
        targets: s.obj,
        x: s.def.originX,
        y: s.def.originY,
        duration: 200,
        onComplete: () => {
          s.def.x = s.def.originX;
          s.def.y = s.def.originY;
        },
      });
    }
  }

  protected getSeamState(): SeamState {
    const entities: SeamEntity[] = [
      ...this.shapes.map((s) => ({
        id: s.def.id,
        type: s.def.type,
        x: s.def.x,
        y: s.def.y,
        dropped: s.def.dropped,
      })),
      ...this.slots.map((sl) => ({
        id: sl.id,
        type: sl.type,
        x: sl.x,
        y: sl.y,
      })),
    ];
    return {
      scene: 'play',
      score: computeScore(this.shapes.map((x) => x.def)),
      level: this.level,
      entities,
      dropped: Object.fromEntries(this.shapes.map((s) => [s.def.id, s.def.dropped])),
      won: this.won,
    };
  }

  protected getSeamEntityWorld(id: string): { x: number; y: number } | null {
    const s = this.shapes.find((x) => x.def.id === id);
    if (s) return { x: s.def.x, y: s.def.y };
    const sl = this.slots.find((x) => x.id === id);
    if (sl) return { x: sl.x, y: sl.y };
    return null;
  }
}
