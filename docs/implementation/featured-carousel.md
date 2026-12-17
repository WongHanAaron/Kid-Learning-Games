# FeaturedCarousel

> Source: `src/platform/components/FeaturedCarousel.tsx`

## Responsibilities

- Owns the auto-rotating featured banner on the home page.
- Cycles through all registered games at a fixed interval (5s).
- Pauses rotation on hover and when the user navigates manually (arrows/dots).
- Renders each slide with the game's accent color, glyph, tags, and a Play button.

## Why this implementation

- Uses `setInterval` + `useEffect` cleanup rather than a CSS animation, so the
  pause-on-hover behavior is trivial and the active index is always in React
  state (accessible to the dots/arrows).
- `aria-roledescription="carousel"` + `aria-hidden` on inactive slides gives
  screen readers the current slide without announcing all of them.

## Reasons to change this class

- **S:** if the carousel gains per-slide content beyond the hero layout (e.g.
  video, reviews), extract the slide renderer into its own component.
- **O:** new slide content should be driven by `GameMeta` fields, not by
  hardcoding per-game layout here.
- **I:** N/A — single consumer (Home page).
- **D:** the game list is injected as a prop; no internal dependency on the
  registry.
