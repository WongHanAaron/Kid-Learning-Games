import { test, expect } from 'vitest';
import { worldToPagePoint } from '@/games/shared/test-seam';

// The Spike 2 formula: canvasPoint = (world - scroll) / zoom, then
// pagePoint = rect.left + canvasPoint * (rect.width / gameWidth).
function fakeCanvas(rect: { left: number; top: number; width: number; height: number }) {
  return { getBoundingClientRect: () => rect } as unknown as HTMLCanvasElement;
}

test('worldToPagePoint maps with no camera offset and no CSS scale', () => {
  const cam = { scrollX: 0, scrollY: 0, zoom: 1 } as never;
  const canvas = fakeCanvas({ left: 0, top: 0, width: 320, height: 240 });
  const p = worldToPagePoint({ x: 100, y: 50 }, cam, canvas, 320, 240);
  expect(p).toEqual({ x: 100, y: 50 });
});

test('worldToPagePoint accounts for camera scroll', () => {
  const cam = { scrollX: 20, scrollY: 10, zoom: 1 } as never;
  const canvas = fakeCanvas({ left: 0, top: 0, width: 320, height: 240 });
  const p = worldToPagePoint({ x: 100, y: 50 }, cam, canvas, 320, 240);
  expect(p).toEqual({ x: 80, y: 40 });
});

test('worldToPagePoint accounts for camera zoom', () => {
  const cam = { scrollX: 0, scrollY: 0, zoom: 2 } as never;
  const canvas = fakeCanvas({ left: 0, top: 0, width: 320, height: 240 });
  const p = worldToPagePoint({ x: 100, y: 50 }, cam, canvas, 320, 240);
  expect(p).toEqual({ x: 50, y: 25 });
});

test('worldToPagePoint accounts for CSS scaling and offset', () => {
  const cam = { scrollX: 0, scrollY: 0, zoom: 1 } as never;
  // Canvas rendered at half size, offset by (10, 20).
  const canvas = fakeCanvas({ left: 10, top: 20, width: 160, height: 120 });
  const p = worldToPagePoint({ x: 100, y: 50 }, cam, canvas, 320, 240);
  // 100 * (160/320) = 50; +10 = 60. 50 * (120/240) = 25; +20 = 45.
  expect(p).toEqual({ x: 60, y: 45 });
});
