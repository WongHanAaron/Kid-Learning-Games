import { test, expect } from '@playwright/test';

// PWA: autoUpdate is configured — the generated service worker calls
// skipWaiting() and clientsClaim() so a new version activates on next load.
test('pwa: autoUpdate configured in service worker', async ({ page }) => {
  await page.goto('/Kid-Learning-Games/');
  // Poll until the active SW source contains both autoUpdate markers. Doing
  // the check and the fetch in one evaluate avoids the race between a
  // separate "wait for active" and "fetch source".
  await expect
    .poll(
      async () => {
        const url = await page.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          return reg?.active?.scriptURL ?? null;
        });
        if (!url) return false;
        const source = await page.evaluate(async (u: string) => {
          const r = await fetch(u);
          return r.text();
        }, url);
        return source.includes('skipWaiting') && source.includes('clientsClaim');
      },
      { timeout: 30000 }
    )
    .toBe(true);
});
