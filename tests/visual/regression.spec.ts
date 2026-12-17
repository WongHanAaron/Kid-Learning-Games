import { test, expect } from '@playwright/test';

// Visual regression: deterministic-frame screenshots match baselines.
// ?test=1&seed=42 locks the RNG and layout, so the same seed renders the same
// frame. Baselines live in tests/visual/regression.spec.ts-snapshots/ (Playwright
// convention); regenerate with `npx playwright test tests/visual --update-snapshots`.

async function shot(page: import('@playwright/test').Page, url: string, name: string) {
  await page.goto(url);
  await page.waitForFunction(() => (window as any).__TEST__?.ready === true);
  await page.waitForFunction(() => (window as any).__TEST__.state().scene === 'play');
  // Let the first interactive frame settle.
  await page.waitForTimeout(200);
  await expect(page.locator('.game-canvas-host canvas')).toHaveScreenshot(`${name}.png`, {
    maxDiffPixels: 50,
  });
}

test('visual: shape-sort deterministic frame', async ({ page }) => {
  await shot(page, '/Kid-Learning-Games/games/shape-sort?test=1&seed=42', 'shape-sort');
});

test('visual: memory-match deterministic frame', async ({ page }) => {
  await shot(page, '/Kid-Learning-Games/games/memory-match?test=1&seed=42', 'memory-match');
});
