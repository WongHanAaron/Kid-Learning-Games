import { test, expect } from '@playwright/test';

// PWA: the service worker serves the app shell offline after a first visit.
async function waitActivated(page: import('@playwright/test').Page) {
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
  await expect
    .poll(async () => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 15000 })
    .toBe(true);
}

test('pwa: service worker serves shell offline after first visit', async ({ context, page }) => {
  await waitActivated(page);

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
  await expect(page.getByRole('heading', { name: 'Learning Games' })).toBeVisible();
});
