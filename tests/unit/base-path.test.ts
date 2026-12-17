import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BASE } from '@/pwa/base';

// Base-path consistency: the #1 documented PWA-on-GitHub-Pages breakage is a
// mismatch between Vite's `base`, the manifest's start_url/scope, and the
// service-worker navigateFallback. These tests assert they all agree, and that
// the *built* manifest's icon URLs carry the base prefix (an unprefixed icon
// path 404s on the live site and makes the PWA non-installable).

const root = resolve(__dirname, '..', '..');

function read(rel: string): string {
  return readFileSync(resolve(root, rel), 'utf8');
}

test('BASE is an absolute subdirectory path', () => {
  expect(BASE).toMatch(/^\/[A-Za-z0-9-]+$/);
});

test('vite.config.ts base and navigateFallback derive from the same BASE', () => {
  const viteConfig = read('vite.config.ts');
  // base and navigateFallback must both reference the shared BASE constant so
  // they cannot drift apart.
  expect(viteConfig).toContain('base: `${BASE}/`');
  expect(viteConfig).toContain('navigateFallback: `${BASE}/index.html`');
  expect(viteConfig).toContain("from './src/pwa/base'");
});

test('manifest start_url derives from the shared BASE constant', () => {
  const manifestSrc = read('src/pwa/manifest.ts');
  expect(manifestSrc).toContain('start_url: `${BASE}/`');
  // All icon URLs must be base-prefixed via the shared constant.
  expect(manifestSrc).toContain("from './base'");
  expect(manifestSrc).not.toMatch(/src: '\/icons\//); // no unprefixed icon paths
});

test('built manifest (dist) has base-prefixed icon URLs', () => {
  // Requires a prior `npm run build`. Skipped gracefully if dist is absent so
  // the unit suite still runs on a clean checkout.
  let raw: string;
  try {
    raw = read('dist/manifest.webmanifest');
  } catch {
    console.log('SKIP  built manifest check — dist/ not built yet');
    return;
  }
  const manifest = JSON.parse(raw);
  expect(manifest.start_url).toBe(`${BASE}/`);
  expect(manifest.scope).toBe(`${BASE}/`);
  for (const icon of manifest.icons ?? []) {
    // Every icon URL must be base-prefixed — an unprefixed path 404s on the
    // live site and blocks installation.
    expect(icon.src, `icon ${icon.sizes} must be base-prefixed`).toMatch(
      new RegExp(`^${BASE.replace('/', '\\/')}/`)
    );
  }
  for (const shortcut of manifest.shortcuts ?? []) {
    expect(shortcut.url).toMatch(new RegExp(`^${BASE.replace('/', '\\/')}/games/`));
    for (const icon of shortcut.icons ?? []) {
      expect(icon.src).toMatch(new RegExp(`^${BASE.replace('/', '\\/')}/`));
    }
  }
});
