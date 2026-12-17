// GameCard: Steam-store-style game tile. Gradient artwork header, title,
// tag pills, and a green "Play Free" button. Clicking anywhere navigates to
// the game.
import { useNavigate } from 'react-router-dom';
import type { GameMeta } from '@/platform/data/types';

export function GameCard({ meta }: { meta: GameMeta }) {
  const navigate = useNavigate();
  const accent = meta.accentColor ?? '#6c5ce7';
  const go = () => navigate(`/games/${meta.id}`);

  return (
    <article
      className="steam-card"
      data-testid={`game-card-${meta.id}`}
      style={{ ['--accent' as string]: accent }}
    >
      <button
        type="button"
        className="steam-card-art"
        aria-label={`${meta.title} — play`}
        onClick={go}
      >
        <span className="steam-card-glyph" aria-hidden>
          {meta.glyph ?? '🎮'}
        </span>
      </button>
      <div className="steam-card-body">
        <h3 className="steam-card-title" onClick={go}>
          {meta.title}
        </h3>
        <div className="steam-card-tags">
          {(meta.tags ?? []).slice(0, 4).map((tag) => (
            <span key={tag} className="tag-pill">
              {tag}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="play-btn"
          data-testid={`play-${meta.id}`}
          onClick={go}
        >
          <span aria-hidden>▶</span> Play Free
        </button>
      </div>
    </article>
  );
}
