# manifest

> Source: `src/pwa/manifest.ts`

## Responsibilities

- Owns the PWA manifest object consumed by `vite-plugin-pwa`.
- Generates one shortcut per registered game from the registry, so adding a
  game never requires a manifest edit.
- Derives every URL (`start_url`, shortcut `url`, icon `src`) from the shared
  `BASE` constant so paths stay base-prefixed.

## Why this implementation

- Uses a **relative** import of the registry (not the `@` alias) because this
  file is loaded by `vite.config.ts` at build time, where the alias is not yet
  available.
- `display` is `as const` to satisfy `Partial<ManifestOptions>` without
  widening to `string`.

## Reasons to change this class

- **S:** if the manifest grows app-specific data (categories, per-game
  metadata beyond title/description), split the shortcut-building into its own
  module.
- **O:** new games should plug in via the registry, not a new entry here.
- **I:** consumers only need the manifest object; keep the export surface to a
  single `manifest` constant.
- **D:** the registry is a concrete import; if the manifest ever needs to be
  built without the full registry (e.g. a minimal offline manifest), inject the
  game list instead.

See [../pwa.md](../pwa.md) for the installability contract this file upholds.
