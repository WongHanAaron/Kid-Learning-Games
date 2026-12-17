// FeaturedCarousel: auto-rotating banner that cycles through every game.
// Each slide reuses the hero layout (art + copy). Auto-advance pauses on hover
// and when the user navigates manually.
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { GameMeta } from '@/platform/data/types';

const ROTATE_MS = 5000;

export function FeaturedCarousel({ games }: { games: GameMeta[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const navigate = useNavigate();

  const count = games.length;
  const go = useCallback(
    (i: number) => setIndex(((i % count) + count) % count),
    [count]
  );

  useEffect(() => {
    if (paused || count <= 1) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [paused, count]);

  return (
    <section
      className="carousel"
      id="featured"
      aria-roledescription="carousel"
      aria-label="Featured games"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {games.map((g, i) => (
        <div
          key={g.id}
          className={`carousel-slide${i === index ? ' active' : ''}`}
          aria-hidden={i !== index}
        >
          <div
            className="carousel-art"
            style={{ ['--accent' as string]: g.accentColor ?? '#6c5ce7' }}
          >
            <span className="carousel-glyph" aria-hidden>
              {g.glyph ?? '🎮'}
            </span>
          </div>
          <div className="carousel-copy">
            <span className="carousel-eyebrow">Featured</span>
            <h2 className="carousel-title">{g.title}</h2>
            <p className="carousel-desc">{g.description}</p>
            <div className="carousel-tags">
              {(g.tags ?? []).map((tag) => (
                <span key={tag} className="tag-pill">
                  {tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              className="play-btn"
              onClick={() => navigate(`/games/${g.id}`)}
            >
              <span aria-hidden>▶</span> Play
            </button>
          </div>
        </div>
      ))}

      {count > 1 && (
        <>
          <button
            type="button"
            className="carousel-arrow prev"
            aria-label="Previous game"
            onClick={() => go(index - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="carousel-arrow next"
            aria-label="Next game"
            onClick={() => go(index + 1)}
          >
            ›
          </button>
          <div className="carousel-dots" role="tablist" aria-label="Choose game">
            {games.map((g, i) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={g.title}
                className={`carousel-dot${i === index ? ' active' : ''}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
