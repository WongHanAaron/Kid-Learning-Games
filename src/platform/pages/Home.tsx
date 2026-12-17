// Home: Steam-store-style landing page. Top nav, a featured-game hero, and a
// grid of every game card.
import { GAMES } from '@/platform/data/registry';
import { CategoryNav } from '@/platform/components/CategoryNav';
import { GameCard } from '@/platform/components/GameCard';
import { useNavigate } from 'react-router-dom';

export function HomePage() {
  const featured = GAMES.find((g) => g.featured) ?? GAMES[0];
  const navigate = useNavigate();

  return (
    <div className="home steam-home">
      <header className="steam-topbar">
        <div className="steam-topbar-inner">
          <span className="steam-logo">
            <span aria-hidden>🎮</span> Learning Games
          </span>
          <nav className="steam-topnav" aria-label="Primary">
            <a className="steam-topnav-link active" href="#specials">
              Specials
            </a>
            <a className="steam-topnav-link" href="#all">
              All Games
            </a>
          </nav>
        </div>
      </header>

      <main className="steam-main">
        {featured && (
          <section className="steam-hero" id="specials" aria-label="Featured game">
            <div
              className="steam-hero-art"
              style={{ ['--accent' as string]: featured.accentColor ?? '#6c5ce7' }}
            >
              <span className="steam-hero-glyph" aria-hidden>
                {featured.glyph ?? '🎮'}
              </span>
            </div>
            <div className="steam-hero-copy">
              <span className="steam-eyebrow">Featured</span>
              <h1 className="steam-hero-title">{featured.title}</h1>
              <p className="steam-hero-desc">{featured.description}</p>
              <div className="steam-hero-tags">
                {(featured.tags ?? []).map((tag) => (
                  <span key={tag} className="tag-pill">
                    {tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="play-btn play-btn-lg"
                onClick={() => navigate(`/games/${featured.id}`)}
              >
                <span aria-hidden>▶</span> Play Free
              </button>
            </div>
          </section>
        )}

        <section className="steam-section" id="all">
          <div className="steam-section-head">
            <h2>Available Games</h2>
            <CategoryNav active={null} />
          </div>
          <div className="game-grid" data-testid="game-grid">
            {GAMES.map((meta) => (
              <GameCard key={meta.id} meta={meta} />
            ))}
          </div>
        </section>
      </main>

      <footer className="steam-footer">
        <p>Learning Games — free, offline-capable, made for kids.</p>
      </footer>
    </div>
  );
}
