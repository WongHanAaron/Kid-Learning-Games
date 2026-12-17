// HUD: score/level overlay. aria-live so screen readers and agents announce
// updates.
export function HUD({ score, level }: { score: number; level: number }) {
  return (
    <div className="hud" aria-live="polite" data-testid="hud">
      <span data-testid="hud-score">Score: {score}</span>
      <span data-testid="hud-level">Level: {level}</span>
    </div>
  );
}
