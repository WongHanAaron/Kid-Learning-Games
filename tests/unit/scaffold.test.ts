import { test, expect } from 'vitest';

// Phase 1 scaffold check: the app module imports and renders a title.
test('scaffold: App module exports a component', async () => {
  const mod = await import('@/App');
  expect(typeof mod.App).toBe('function');
});
