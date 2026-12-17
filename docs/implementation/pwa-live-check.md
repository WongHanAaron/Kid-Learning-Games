# pwa-live-check

> Source: `scripts/pwa-live-check.mjs`

## Responsibilities

- Verifies the **deployed** site is still installable by fetching the live
  manifest and asserting each installability criterion against the real URLs.
- Fails (exit 1) if any check fails, so the calling workflow reports a broken
  deploy.

## Why this implementation

- Checks that every manifest icon URL returns 200 with an `image/*` type — this
  is the check that catches base-path drift (an unprefixed icon path 404s and
  silently blocks installation).
- Retries with backoff and paces requests because GitHub Pages throttles
  bursts; a transient 503 during CDN propagation must not fail the check.
- Resolves the (possibly relative) `start_url` against the site origin before
  fetching it.

## Reasons to change this class

- **S:** if it grows beyond installability (e.g. checking game asset caching or
  Lighthouse scores), split those into separate scripts.
- **O:** new criteria should be added as independent `check(...)` calls, not by
  restructuring the existing ones.
- **I:** N/A — it's a single-purpose script with one exit-code interface.
- **D:** takes `SITE_URL`/`BASE` from the environment so it can point at any
  deployment (staging, custom domain) without code changes.

Run by `.github/workflows/pwa-live-check.yml` (post-deploy + daily). See
[../pwa.md](../pwa.md).
