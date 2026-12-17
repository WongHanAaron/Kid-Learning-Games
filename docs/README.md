# Documentation

The project's operating manual is [`AGENTS.md`](../AGENTS.md) at the repo root —
read that first. Reference docs live here; per-file implementation docs live in
[implementation/](implementation/).

## Reference

- [pwa.md](pwa.md) — PWA installability contract, the base-path invariant, and
  the automated checks that keep the app installable.

## Implementation

- [implementation/manifest.md](implementation/manifest.md) — `src/pwa/manifest.ts`
- [implementation/pwa-live-check.md](implementation/pwa-live-check.md) —
  `scripts/pwa-live-check.mjs`
- [implementation/featured-carousel.md](implementation/featured-carousel.md) —
  `src/platform/components/FeaturedCarousel.tsx`
- [implementation/game-detail-modal.md](implementation/game-detail-modal.md) —
  `src/platform/components/GameDetailModal.tsx`
- [implementation/gen-icons.md](implementation/gen-icons.md) —
  `scripts/gen-icons.mjs`

Not documented (trivial): `src/pwa/base.ts` (one-line constant, the single
source of truth for the base path — see [pwa.md](pwa.md)) and
`src/platform/data/version.ts` (re-exports `package.json` version for the
footer).
