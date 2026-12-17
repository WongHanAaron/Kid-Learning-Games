import { test, expect } from '@playwright/test';

// CUMULATIVE E2E FLOW — started in Phase 2, extended in every later phase.
// Each version asserts everything the previous version proved, plus the new
// step. Never replace this test; grow it.
//
// v1 (Phase 2): browse UI — home renders categories + cards; clicking a
// category filters the grid; clicking a card navigates to the game page.
// v2 (Phase 3): the game page mounts a Phaser game and the test seam
// (window.__TEST__) is live with ready=true.
// v3 (Phase 4): drive shape-sort gameplay in deterministic test mode —
// drag shapes into slots, score, win, and persist progress to IndexedDB.
// v4 (Phase 5): the cached game still launches and reaches the interactive
// frame with zero network (offline play of a precached game).
// v5 (Phase 7): the second game (memory-match) is playable via the same seam —
// flip a matching pair and assert it stays revealed (matched).

test('flow: browse + seam + shape-sort + offline + memory-match (v5)', async ({ page }) => {
  // Home renders category tabs and a card for every registered game.
  await page.goto('/Kid-Learning-Games/');
  await expect(page.getByTestId('category-tab-puzzles')).toBeVisible();
  await expect(page.getByTestId('category-tab-memory')).toBeVisible();
  await expect(page.getByTestId('game-card-shape-sort')).toBeVisible();
  await expect(page.getByTestId('game-card-memory-match')).toBeVisible();

  // Clicking a category tab navigates to the category page, which shows only
  // that category's games.
  await page.getByTestId('category-tab-puzzles').click();
  await expect(page).toHaveURL(/\/category\/puzzles/);
  await expect(page.getByTestId('game-card-shape-sort')).toBeVisible();
  await expect(page.getByTestId('game-card-memory-match')).not.toBeVisible();

  // Clicking a game card's Play button navigates to the game page.
  await page.getByTestId('play-shape-sort').click();
  await expect(page).toHaveURL(/\/games\/shape-sort/);
  await expect(page.getByRole('heading', { name: 'Shape Sort' })).toBeVisible();

  // v2: the Phaser game mounts and the test seam is live with ready=true.
  await expect(page.locator('.game-canvas-host canvas')).toHaveCount(1);
  await page.waitForFunction(() => (window as any).__TEST__?.ready === true);
  const state = await page.evaluate(() => (window as any).__TEST__.state());
  expect(typeof state.scene).toBe('string');
  expect(Array.isArray(state.entities)).toBe(true);

  // v3: drive the shape-sort gameplay in deterministic test mode.
  await page.goto('/Kid-Learning-Games/games/shape-sort?test=1&seed=42');
  await page.waitForFunction(() => (window as any).__TEST__?.ready === true);
  await page.waitForFunction(() => (window as any).__TEST__.state().scene === 'play');

  // Drag shape-circle into slot-circle; it should score and mark dropped.
  const shapePt = await page.evaluate(() => (window as any).__TEST__.getEntityPagePoint('shape-circle'));
  const slotPt = await page.evaluate(() => (window as any).__TEST__.getEntityPagePoint('slot-circle'));
  await page.mouse.move(shapePt.x, shapePt.y);
  await page.mouse.down();
  await page.mouse.move(slotPt.x, slotPt.y, { steps: 15 });
  await page.mouse.up();
  await page.waitForFunction(() => (window as any).__TEST__.state().dropped['shape-circle'] === true);
  let s = await page.evaluate(() => (window as any).__TEST__.state());
  expect(s.score).toBe(1);

  // Complete the remaining shapes (square, triangle) to win.
  for (const type of ['square', 'triangle']) {
    const sp = await page.evaluate((t) => (window as any).__TEST__.getEntityPagePoint(`shape-${t}`), type);
    const sl = await page.evaluate((t) => (window as any).__TEST__.getEntityPagePoint(`slot-${t}`), type);
    await page.mouse.move(sp.x, sp.y);
    await page.mouse.down();
    await page.mouse.move(sl.x, sl.y, { steps: 15 });
    await page.mouse.up();
    await page.waitForFunction((t) => (window as any).__TEST__.state().dropped[`shape-${t}`] === true, type);
  }
  await page.waitForFunction(() => (window as any).__TEST__.state().won === true);
  s = await page.evaluate(() => (window as any).__TEST__.state());
  expect(s.score).toBe(3);
  // The win overlay shows and progress was saved to IndexedDB.
  await expect(page.getByTestId('win-overlay')).toBeVisible();
  const saved = await page.evaluate(async () => {
    const dbs = await indexedDB.databases();
    return dbs.some((d) => d.name === 'learning-games');
  });
  expect(saved).toBe(true);

  // v4: the game is now precached; going offline still lets it launch and
  // reach the interactive frame (offline play of a cached game). The page is
  // already at the game URL and SW-controlled, so a reload re-serves it from
  // cache with zero network.
  await page.context().setOffline(true);
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => (window as any).__TEST__?.ready === true);
  const offlineState = await page.evaluate(() => (window as any).__TEST__.state());
  expect(offlineState.scene).toBe('play');

  // v5: the second game (memory-match) is playable via the same seam.
  await page.context().setOffline(false);
  await page.goto('/Kid-Learning-Games/games/memory-match?test=1&seed=42');
  await page.waitForFunction(() => (window as any).__TEST__?.ready === true);
  await page.waitForFunction(() => (window as any).__TEST__.state().scene === 'play');

  // Find a matching pair from the board state and flip both cards; they
  // should stay revealed (matched).
  const pair = await page.evaluate(
    (): string[] | null => {
      const state = (window as any).__TEST__.state();
      const byPair: Record<string, string[]> = {};
      for (const e of state.entities as Array<{ id: string; pairId: string }>) {
        (byPair[e.pairId] = byPair[e.pairId] ?? []).push(e.id);
      }
      for (const ids of Object.values(byPair)) {
        if (ids.length === 2) return ids;
      }
      return null;
    }
  );
  expect(pair).not.toBeNull();
  const pairIds = pair!;
  for (const id of pairIds) {
    const pt = await page.evaluate((i: string) => (window as any).__TEST__.getEntityPagePoint(i), id);
    await page.mouse.click(pt.x, pt.y);
  }
  await page.waitForFunction(
    (ids: string[]) =>
      ids.every(
        (i) =>
          (window as any).__TEST__.state().entities.find((e: { id: string; matched: boolean }) => e.id === i)
            ?.matched === true
      ),
    pairIds
  );
  const mmState = await page.evaluate(() => (window as any).__TEST__.state());
  expect(mmState.score).toBe(1);
});
