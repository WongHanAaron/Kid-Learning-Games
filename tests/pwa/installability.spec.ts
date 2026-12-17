import { test, expect } from '@playwright/test';

// PWA: manifest + SW + offline start_url satisfy Chromium installability.
test('pwa: installability criteria met', async ({ context, page }) => {
  await page.goto('/Kid-Learning-Games/');
  await page.reload();
  await page.waitForFunction(
    async () => {
      const reg = await navigator.serviceWorker?.getRegistration();
      return reg?.active?.state === 'activated';
    },
    undefined,
    { timeout: 30000 }
  );
  // Confirm the SW actually controls this page before going offline.
  await expect
    .poll(async () => page.evaluate(() => !!navigator.serviceWorker.controller), {
      timeout: 15000,
    })
    .toBe(true);

  // Manifest is fetchable and valid.
  const manifestUrl = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]');
    return link ? (link as HTMLLinkElement).href : null;
  });
  expect(manifestUrl).toBeTruthy();

  const manifest = await page.evaluate(async (url: string) => {
    const res = await fetch(url);
    return res.json();
  }, manifestUrl!);
  expect(manifest.name).toBeTruthy();
  expect(manifest.short_name).toBeTruthy();
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBeTruthy();
  const sizes = (manifest.icons ?? []).map((i: { sizes: string }) => i.sizes);
  expect(sizes.some((s: string) => s.includes('192'))).toBe(true);
  expect(sizes.some((s: string) => s.includes('512'))).toBe(true);
  // Shortcuts are generated from the registry (one per game).
  expect((manifest.shortcuts ?? []).length).toBeGreaterThanOrEqual(2);

  // start_url loads offline.
  await context.setOffline(true);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await page.reload({ waitUntil: 'commit', timeout: 15000 });
      break;
    } catch {
      if (attempt === 1) throw new Error('offline reload did not commit');
      await page.waitForTimeout(500);
    }
  }
  await expect(page.locator('#root')).toBeVisible();
});
