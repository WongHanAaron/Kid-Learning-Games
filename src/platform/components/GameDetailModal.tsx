// GameDetailModal: full-screen overlay that shows more detail about a game
// when its card is clicked. The Play button (on the card or here) is the only
// thing that actually launches the game; everything else just closes the modal.
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { GameMeta } from '@/platform/data/types';
import { CATEGORIES } from '@/platform/data/registry';

export function GameDetailModal({
  meta,
  onClose,
}: {
  meta: GameMeta;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const accent = meta.accentColor ?? '#6c5ce7';
  const category = CATEGORIES.find((c) => c.id === meta.category);

  // Close on Escape and lock background scroll while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const play = () => navigate(`/games/${meta.id}`);

  return (
    <div
      className="detail-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="detail-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${meta.title} details`}
        ref={panelRef}
        tabIndex={-1}
        style={{ ['--accent' as string]: accent }}
      >
        <button
          type="button"
          className="detail-close"
          aria-label="Close details"
          onClick={onClose}
        >
          ×
        </button>

        <div className="detail-hero">
          <div className="detail-hero-art">
            <span className="detail-hero-glyph" aria-hidden>
              {meta.glyph ?? '🎮'}
            </span>
          </div>
          <div className="detail-hero-copy">
            <span className="detail-eyebrow">
              {category ? `${category.icon} ${category.label}` : 'Game'}
            </span>
            <h2 className="detail-title">{meta.title}</h2>
            <p className="detail-desc">{meta.description}</p>
            <div className="detail-tags">
              {(meta.tags ?? []).map((tag) => (
                <span key={tag} className="tag-pill">
                  {tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              className="play-btn play-btn-lg"
              data-testid={`detail-play-${meta.id}`}
              onClick={play}
            >
              <span aria-hidden>▶</span> Play
            </button>
          </div>
        </div>

        <div className="detail-section">
          <h3 className="detail-section-title">Screenshots</h3>
          <div className="detail-shots">
            {['Overview', 'Gameplay', 'Win screen'].map((label, i) => (
              <figure className="detail-shot" key={label}>
                <div
                  className="detail-shot-art"
                  style={{ ['--shot-offset' as string]: `${i * 18}%` }}
                >
                  <span className="detail-shot-glyph" aria-hidden>
                    {meta.glyph ?? '🎮'}
                  </span>
                </div>
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
