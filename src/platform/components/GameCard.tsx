// GameCard: Steam-store-style game tile. Clicking the card opens a detail
// modal with more info; only the Play button launches the game directly.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { GameMeta } from '@/platform/data/types';
import { GameDetailModal } from '@/platform/components/GameDetailModal';

export function GameCard({ meta }: { meta: GameMeta }) {
  const navigate = useNavigate();
  const [showDetail, setShowDetail] = useState(false);
  const accent = meta.accentColor ?? '#6c5ce7';
  const go = () => navigate(`/games/${meta.id}`);

  return (
    <>
      <article
        className="steam-card"
        data-testid={`game-card-${meta.id}`}
        style={{ ['--accent' as string]: accent }}
        onClick={() => setShowDetail(true)}
      >
        <div
          className="steam-card-art"
          role="button"
          tabIndex={0}
          aria-label={`${meta.title} — details`}
          onClick={(e) => {
            e.stopPropagation();
            setShowDetail(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowDetail(true);
            }
          }}
        >
          <span className="steam-card-glyph" aria-hidden>
            {meta.glyph ?? '🎮'}
          </span>
        </div>
        <div className="steam-card-body">
          <h3
            className="steam-card-title"
            onClick={(e) => {
              e.stopPropagation();
              setShowDetail(true);
            }}
          >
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
            onClick={(e) => {
              e.stopPropagation();
              go();
            }}
          >
            <span aria-hidden>▶</span> Play
          </button>
        </div>
      </article>
      {showDetail && (
        <GameDetailModal meta={meta} onClose={() => setShowDetail(false)} />
      )}
    </>
  );
}
