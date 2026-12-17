// Determinism: makes canvas games testable. Seeded RNG, fixed timestep, locked
// DPR, and ?test=1&seed=N parsing. In test mode all RNG goes through the seeded
// PRNG, physics uses a fixed timestep, DPR is locked to 1, and asset loading is
// awaited before ready = true.
export interface DeterminismConfig {
  testMode: boolean;
  seed: number;
  fixedTimestep: boolean; // physics on fixed 60Hz
  lockedDPR: number; // devicePixelRatio override
  animationsDisabled: boolean;
}

// mulberry32 — small, fast, deterministic PRNG.
export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Parse ?test=1&seed=42 from the current URL.
export function parseTestParams(): { testMode: boolean; seed: number } {
  const params = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : ''
  );
  const testMode = params.get('test') === '1';
  const seedRaw = params.get('seed');
  const seed = seedRaw !== null && !Number.isNaN(Number(seedRaw)) ? Number(seedRaw) : 42;
  return { testMode, seed };
}

// Build a DeterminismConfig from parsed params.
export function buildDeterminismConfig(
  testMode: boolean,
  seed: number
): DeterminismConfig {
  return {
    testMode,
    seed,
    fixedTimestep: testMode,
    lockedDPR: testMode ? 1 : 0,
    animationsDisabled: testMode,
  };
}
