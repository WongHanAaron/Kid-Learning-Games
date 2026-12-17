// PWA live check: verifies the *deployed* site is still installable.
// Run by the pwa-live-check workflow (post-deploy + daily). Fails the job if
// any installability criterion is broken on the live site.
//
//   SITE_URL=https://user.github.io/Repo/ BASE=/Repo node scripts/pwa-live-check.mjs
const SITE_URL = process.env.SITE_URL;
const BASE = process.env.BASE;

if (!SITE_URL || !BASE) {
  console.error('SITE_URL and BASE env vars are required');
  process.exit(1);
}

const failures = [];
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(name);
}

async function head(url) {
  // Retry with backoff: GitHub Pages throttles bursts of requests.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { method: 'GET' });
      return { status: res.status, type: res.headers.get('content-type') ?? '' };
    } catch (err) {
      if (attempt === 2) return { status: 0, type: '', error: String(err) };
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    }
  }
}

// 1. Manifest is served and valid.
const manifestRes = await fetch(`${SITE_URL}manifest.webmanifest`);
check('manifest served', manifestRes.status === 200, `HTTP ${manifestRes.status}`);
if (manifestRes.status !== 200) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
const manifest = await manifestRes.json();

check('manifest.name', Boolean(manifest.name));
check('manifest.short_name', Boolean(manifest.short_name));
check('manifest.display === standalone', manifest.display === 'standalone', manifest.display);
check(
  'manifest.start_url matches base',
  manifest.start_url === `${BASE}/`,
  manifest.start_url
);
check(
  'manifest.scope matches base',
  manifest.scope === `${BASE}/`,
  manifest.scope
);

// 2. Required icon sizes are declared.
const sizes = (manifest.icons ?? []).map((i) => i.sizes ?? '');
check('declares 192px icon', sizes.some((s) => s.includes('192')));
check('declares 512px icon', sizes.some((s) => s.includes('512')));

// 3. Every declared icon URL actually loads (the check that catches base-path
//    drift — an unprefixed icon path 404s and blocks installation). Deduped:
//    shortcut icons usually repeat the main icons.
const iconSrcs = [
  ...(manifest.icons ?? []).map((i) => i.src),
  ...((manifest.shortcuts ?? []).flatMap((s) => s.icons ?? [])).map((i) => i.src),
];
for (const src of [...new Set(iconSrcs)]) {
  const abs = src.startsWith('http') ? src : new URL(src, SITE_URL).href;
  const r = await head(abs);
  check(`icon loads: ${src}`, r.status === 200 && r.type.includes('image/'), `HTTP ${r.status} ${r.type}`);
  await new Promise((res) => setTimeout(res, 300)); // be gentle with the CDN
}

// 4. Service worker is served.
await new Promise((res) => setTimeout(res, 500));
const sw = await head(`${SITE_URL}sw.js`);
check('service worker served', sw.status === 200, `HTTP ${sw.status}`);

// 5. start_url loads (the shell must be reachable). Resolve the (possibly
// relative) start_url against the site origin.
await new Promise((res) => setTimeout(res, 500));
const startUrl = manifest.start_url.startsWith('http')
  ? manifest.start_url
  : new URL(manifest.start_url, SITE_URL).href;
const shell = await head(startUrl);
check('start_url loads', shell.status === 200 && shell.type.includes('html'), `HTTP ${shell.status} ${shell.type} ${startUrl}`);

if (failures.length > 0) {
  console.error(`\n${failures.length} live PWA check(s) failed: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll live PWA checks passed — the deployed app is installable.');
