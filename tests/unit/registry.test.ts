import { test, expect, vi } from 'vitest';
import { CATEGORIES, GAMES, getGameById, getGamesByCategory } from '@/platform/data/registry';

// The game modules import Phaser at the top level; mock it so the registry
// integrity test doesn't pull in the full engine (and its WebGL deps).
vi.mock('phaser', () => ({
  default: {
    Game: class {
      destroy() {}
    },
    Scene: class {
      scale = { on: () => {} };
      cameras = { main: { scrollX: 0, scrollY: 0, zoom: 1 } };
    },
    AUTO: 0,
    CANVAS: 1,
  },
}));

test('registry has no duplicate game ids', () => {
  const ids = GAMES.map((g) => g.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('every game references a valid category', () => {
  const catIds = new Set(CATEGORIES.map((c) => c.id));
  for (const g of GAMES) {
    expect(catIds.has(g.category)).toBe(true);
  }
});

test('getGameById resolves registered games and undefined for others', () => {
  expect(getGameById('shape-sort')?.title).toBe('Shape Sort');
  expect(getGameById('nope')).toBeUndefined();
});

test('getGamesByCategory filters correctly', () => {
  expect(getGamesByCategory('puzzles').map((g) => g.id)).toContain('shape-sort');
  expect(getGamesByCategory('memory').map((g) => g.id)).toContain('memory-match');
  expect(getGamesByCategory('math')).toHaveLength(0);
});

test('each game load() resolves to a module with a default createGame export', async () => {
  for (const g of GAMES) {
    const mod = await g.load();
    expect(typeof mod.default).toBe('function');
  }
});
