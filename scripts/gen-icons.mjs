// Generates the PWA icon set from the brand SVGs in public/icons/preview.html:
// pwa-192x192.png, pwa-512x512.png, logo-512.png (icon + wordmark),
// apple-touch-icon.png (180) and favicon.ico.
// Uses sharp + sharp-ico (devDependencies) for SVG rasterization.
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import ico from 'sharp-ico';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const outDir = join(root, 'public', 'icons');
mkdirSync(outDir, { recursive: true });

const preview = readFileSync(join(outDir, 'preview.html'), 'utf8');

// Pull a named variant's SVG out of the preview sheet. Each variant is wrapped
// in a div whose label (e.g. "02_icon_large_512") follows the SVG.
function svgFor(label) {
  const idx = preview.indexOf(label);
  if (idx === -1) throw new Error(`variant ${label} not found in preview.html`);
  const before = preview.slice(0, idx);
  const open = before.lastIndexOf('<svg');
  const close = before.lastIndexOf('</svg>');
  if (open === -1 || close === -1 || close < open) {
    throw new Error(`could not extract SVG for ${label}`);
  }
  return before.slice(open, close + '</svg>'.length);
}

const icon512 = Buffer.from(svgFor('02_icon_large_512'));
const logo512 = Buffer.from(svgFor('01_logo_full_with_title'));
const favicon32 = Buffer.from(svgFor('07_favicon_32'));

// PWA manifest icons.
await sharp(icon512, { density: 96 }).resize(512, 512).png().toFile(join(outDir, 'pwa-512x512.png'));
// Logo with wordmark, for install prompts / splash screens.
await sharp(logo512, { density: 96 }).resize(512, 512).png().toFile(join(outDir, 'logo-512.png'));
await sharp(icon512, { density: 96 }).resize(192, 192).png().toFile(join(outDir, 'pwa-192x192.png'));
// Apple touch icon: 180x180, no rounded corners of its own (iOS masks it).
await sharp(icon512, { density: 96 }).resize(180, 180).png().toFile(join(outDir, 'apple-touch-icon.png'));
// Favicon: multi-size ICO (16/32/48) from the dedicated 32px favicon art.
await ico.sharpsToIco(
  [sharp(favicon32, { density: 96 })],
  join(root, 'public', 'favicon.ico'),
  { sizes: [16, 32, 48] }
);

console.log('icons generated in', outDir);
