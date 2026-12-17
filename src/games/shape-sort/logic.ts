// Shape Sort — pure game logic (no Phaser imports), so it is unit-testable.
// PlayScene uses these to lay out the level, detect matches, and score.
export interface ShapeDef {
  id: string;
  type: string;
  x: number;
  y: number;
  originX: number;
  originY: number;
  dropped: boolean;
}

export interface SlotDef {
  id: string;
  type: string;
  x: number;
  y: number;
}

export interface LevelDef {
  slots: SlotDef[];
  shapes: ShapeDef[];
}

// A shape within this distance of its matching slot counts as a drop.
export const MATCH_THRESHOLD = 30;

// Level 1: a fixed, deterministic layout. Slots sit at the top; shapes start
// at the bottom in a shuffled x-order so the kid must match by type.
export function createLevel(level: number): LevelDef {
  const slots: SlotDef[] = [
    { id: 'slot-circle', type: 'circle', x: 60, y: 50 },
    { id: 'slot-square', type: 'square', x: 160, y: 50 },
    { id: 'slot-triangle', type: 'triangle', x: 260, y: 50 },
  ];
  const shapes: ShapeDef[] = [
    { id: 'shape-circle', type: 'circle', x: 260, y: 190, originX: 260, originY: 190, dropped: false },
    { id: 'shape-square', type: 'square', x: 60, y: 190, originX: 60, originY: 190, dropped: false },
    { id: 'shape-triangle', type: 'triangle', x: 160, y: 190, originX: 160, originY: 190, dropped: false },
  ];
  // Higher levels could reshuffle with a seeded RNG; level 1 stays fixed.
  void level;
  return { slots, shapes };
}

export function isMatch(shape: ShapeDef, slot: SlotDef): boolean {
  if (shape.type !== slot.type) return false;
  const dx = shape.x - slot.x;
  const dy = shape.y - slot.y;
  return Math.sqrt(dx * dx + dy * dy) <= MATCH_THRESHOLD;
}

export function computeScore(shapes: ShapeDef[]): number {
  return shapes.filter((s) => s.dropped).length;
}

export function isWin(shapes: ShapeDef[]): boolean {
  return shapes.length > 0 && shapes.every((s) => s.dropped);
}
