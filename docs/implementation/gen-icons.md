# gen-icons

> Source: `scripts/gen-icons.mjs`

## Responsibilities

- Generates the PWA icon set from the brand SVG variants in
  `public/icons/preview.html` (the design sheet).
- Emits `pwa-192x192.png`, `pwa-512x512.png`, `logo-512.png` (icon + wordmark),
  `apple-touch-icon.png` (180), and a multi-size `favicon.ico` (16/32/48).

## Why this implementation

- Uses `sharp` + `sharp-ico` to rasterize SVG at `density: 96` so the output
  pixel dimensions are exact (SVG has no intrinsic size).
- Extracts each variant's SVG by locating its label in `preview.html` and
  slicing the nearest preceding `<svg>…</svg>` — no separate source files to
  keep in sync with the design sheet.

## Reasons to change this class

- **S:** if the icon set grows (maskable variants, monochrome for Android
  adaptive icons), add new `sharp` calls here rather than a second script.
- **O:** new brand variants should be added to `preview.html` with a label,
  then referenced here — the extraction is label-driven.
- **I:** N/A — single-purpose build script.
- **D:** reads the design sheet from `public/icons/preview.html`; if that path
  moves, update the `outDir`/`preview` references.

Run with `npm run gen-icons` after changing the brand art. The generated PNGs
are committed so the build doesn't depend on `sharp` at deploy time.
