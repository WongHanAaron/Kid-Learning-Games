# GameDetailModal

> Source: `src/platform/components/GameDetailModal.tsx`

## Responsibilities

- Owns the full-screen game-detail overlay shown when a game card is clicked.
- Displays the hero (art + title + description + tags + Play button) and a
  placeholder screenshot strip.
- Closes on Escape, backdrop click, or the close button; locks background
  scroll while open.

## Why this implementation

- The Play button is the **only** element that navigates to the game; every
  other interaction (backdrop, Escape, close) just dismisses the modal. This
  keeps the card→modal→play flow predictable for both users and E2E tests.
- Focus is moved to the dialog panel on open and body scroll is locked, per
  standard modal accessibility practice.

## Reasons to change this class

- **S:** if the screenshot strip becomes real (per-game images from the
  registry), extract it into a `GameScreenshots` component.
- **O:** new detail sections (reviews, similar games) should be added as
  siblings of `.detail-section`, not by restructuring the hero.
- **I:** the modal takes `{ meta, onClose }` — if a second consumer needs only
  the hero (e.g. a compact variant), consider splitting the hero into its own
  exported component.
- **D:** category lookup goes through the registry import; if the modal ever
  needs async data (e.g. fetch reviews), inject it via props rather than
  importing a data layer here.
