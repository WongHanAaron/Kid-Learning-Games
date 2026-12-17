import { test, expect } from 'vitest';
import { createSeededRandom, parseTestParams, buildDeterminismConfig } from '@/games/shared/determinism';

test('createSeededRandom(42) yields a known, reproducible sequence', () => {
  const a = createSeededRandom(42);
  const b = createSeededRandom(42);
  const seqA = Array.from({ length: 5 }, () => a());
  const seqB = Array.from({ length: 5 }, () => b());
  expect(seqA).toEqual(seqB);
  // Values are in [0, 1).
  for (const v of seqA) {
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(1);
  }
  // Different seeds diverge.
  const c = createSeededRandom(43);
  const seqC = Array.from({ length: 5 }, () => c());
  expect(seqC).not.toEqual(seqA);
});

test('parseTestParams reads ?test=1&seed=42', () => {
  window.history.replaceState(null, '', '/Kid-Learning-Games/games/shape-sort?test=1&seed=42');
  expect(parseTestParams()).toEqual({ testMode: true, seed: 42 });

  window.history.replaceState(null, '', '/Kid-Learning-Games/games/shape-sort');
  expect(parseTestParams()).toEqual({ testMode: false, seed: 42 });

  window.history.replaceState(null, '', '/Kid-Learning-Games/games/shape-sort?test=1&seed=7');
  expect(parseTestParams()).toEqual({ testMode: true, seed: 7 });
});

test('buildDeterminismConfig locks DPR and timestep in test mode', () => {
  const cfg = buildDeterminismConfig(true, 42);
  expect(cfg.fixedTimestep).toBe(true);
  expect(cfg.lockedDPR).toBe(1);
  expect(cfg.animationsDisabled).toBe(true);
  const normal = buildDeterminismConfig(false, 42);
  expect(normal.fixedTimestep).toBe(false);
  expect(normal.lockedDPR).toBe(0);
});
