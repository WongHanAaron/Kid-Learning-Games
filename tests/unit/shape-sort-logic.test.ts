import { test, expect } from 'vitest';
import {
  createLevel,
  isMatch,
  computeScore,
  isWin,
  MATCH_THRESHOLD,
  type ShapeDef,
} from '@/games/shape-sort/logic';

function shape(partial: Partial<ShapeDef> = {}): ShapeDef {
  return {
    id: 'shape-circle',
    type: 'circle',
    x: 0,
    y: 0,
    originX: 0,
    originY: 0,
    dropped: false,
    ...partial,
  };
}

test('createLevel returns 3 slots and 3 shapes with matching types', () => {
  const level = createLevel(1);
  expect(level.slots).toHaveLength(3);
  expect(level.shapes).toHaveLength(3);
  const slotTypes = level.slots.map((s) => s.type).sort();
  const shapeTypes = level.shapes.map((s) => s.type).sort();
  expect(slotTypes).toEqual(shapeTypes);
});

test('isMatch is true only for same type within threshold', () => {
  const slot = { id: 'slot-circle', type: 'circle', x: 100, y: 100 };
  expect(isMatch(shape({ x: 100, y: 100 }), slot)).toBe(true);
  expect(isMatch(shape({ x: 100 + MATCH_THRESHOLD, y: 100 }), slot)).toBe(true);
  expect(isMatch(shape({ x: 100 + MATCH_THRESHOLD + 1, y: 100 }), slot)).toBe(false);
  expect(isMatch(shape({ type: 'square', x: 100, y: 100 }), slot)).toBe(false);
});

test('computeScore counts dropped shapes', () => {
  const shapes = [
    shape({ id: 'a', dropped: true }),
    shape({ id: 'b', dropped: false }),
    shape({ id: 'c', dropped: true }),
  ];
  expect(computeScore(shapes)).toBe(2);
});

test('isWin is true only when all shapes are dropped', () => {
  expect(isWin([shape({ dropped: true }), shape({ id: 'b', dropped: true })])).toBe(true);
  expect(isWin([shape({ dropped: true }), shape({ id: 'b', dropped: false })])).toBe(false);
  expect(isWin([])).toBe(false);
});
