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

  // Every manifest icon URL must actually load (HTTP 200, image/png). This is
  // the check that catches a base-path mismatch: an unprefixed icon path 404s
  // and Chromium will not offer to install the app.
  const iconStatuses = await page.evaluate(async (m: {
    icons?: Array<{ src: string }>;
    shortcuts?: Array<{ icons?: Array<{ src: string }> }>;
  }) => {
    const srcs = [
      ...(m.icons ?? []).map((i) => i.src),
      ...((m.shortcuts ?? []).flatMap((s) => s.icons ?? [])).map((i) => i.src),
    ];
    const results: Array<{ src: string; status: number; type: string }> = [];
    for (const src of srcs) {
      const res = await fetch(src, { method: 'GET' });
      results.push({ src, status: res.status, type: res.headers.get('content-type') ?? '' });
    }
    return results;
  }, manifest);
  expect(iconStatuses.length).toBeGreaterThan(0);
  for (const { src, status, type } of iconStatuses) {
    expect(status, `icon ${src} should load`).toBe(200);
    expect(type, `icon ${src} should be an image`).toContain('image/');
  }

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

// The strongest installability signal: Chromium fires beforeinstallprompt only
// when ALL its criteria are met (valid manifest, loadable 192+512 icons,
// registered service worker, offline-capable start_url). When the browser
// offers to install, the PWA is installable — verified by the browser itself.
//
// Caveat: headless Chromium does not always dispatch beforeinstallprompt (a
// known limitation). So this test uses the event when it fires, and otherwise
// falls back to asserting the installability criteria directly — keeping the
// check meaningful without making CI flaky.
test('pwa: installable (beforeinstallprompt or criteria fallback)', async ({ context, page }) => {
  await context.addInitScript(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); // Keep the event object so we can inspect it.
      (window as unknown as { __BIP__: unknown }).__BIP__ = e;
    });
  });

  // Establish the service worker: first visit registers + activates it.
  await page.goto('/Kid-Learning-Games/');
  await page.waitForFunction(
    async () => {
      const reg = await navigator.serviceWorker?.getRegistration();
      return reg?.active?.state === 'activated';
    },
    undefined,
    { timeout: 30000 }
  );

  // A second navigation gives Chromium a chance to evaluate installability and
  // dispatch beforeinstallprompt (it requires the SW to have controlled a load).
  await page.goto('/Kid-Learning-Games/');
  // Poll for up to 10s for the event to fire.
  let fired = false;
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    fired = await page.evaluate(
      () => !!(window as unknown as { __BIP__?: unknown }).__BIP__
    );
    if (fired) break;
    await page.waitForTimeout(500);
  }

  if (fired) {
    // Strong path: the browser itself declared the app installable.
    const canPrompt = await page.evaluate(
      () =>
        !!(window as unknown as { __BIP__?: { prompt?: () => Promise<void> } }).__BIP__?.prompt
    );
    expect(canPrompt).toBe(true);
    return;
  }

  // Fallback path (headless env didn't dispatch the event): assert the
  // installability criteria directly.
  const manifest = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
    if (!link) throw new Error('no manifest link');
    const res = await fetch(link.href);
    return res.json();
  });
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBeTruthy();
  const iconStatuses = await page.evaluate(async (m: { icons?: Array<{ src: string }> }) => {
    const out: number[] = [];
    for (const icon of m.icons ?? []) {
      const res = await fetch(icon.src, { method: 'GET' });
      out.push(res.status);
    }
    return out;
  }, manifest);
  expect(iconStatuses.length).toBeGreaterThan(0);
  for (const status of iconStatuses) expect(status).toBe(200);
});
