// Home: Steam-store-style landing page. Top nav, an auto-rotating featured
// carousel, and a grid of every game card.
import { GAMES } from '@/platform/data/registry';
import { CategoryNav } from '@/platform/components/CategoryNav';
import { GameCard } from '@/platform/components/GameCard';
import { FeaturedCarousel } from '@/platform/components/FeaturedCarousel';
import { APP_VERSION } from '@/platform/data/version';

export function HomePage() {
  return (
    <div className="home steam-home">
      <header className="steam-topbar">
        <div className="steam-topbar-inner">
          <span className="steam-logo">
            <svg
              className="logo-mark"
              viewBox="0 0 512 512"
              width="28"
              height="28"
              aria-hidden
              focusable="false"
            >
              <g transform="translate(256.0,222.3542857142857) scale(2.9257)">
                <path d="M-11 50 Q0 85 11 50Z" fill="#fb923c" />
                <path d="M-5 50 Q0 68 5 50Z" fill="#fde047" />
                <path
                  d="M24.0 -4 L28.8 36.1 Q30.0 46.0 39.3 49.7 L54.1 55.7"
                  stroke="#6366f1"
                  fill="none"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <g transform="scale(-1,1)">
                  <path
                    d="M24.0 -4 L28.8 36.1 Q30.0 46.0 39.3 49.7 L54.1 55.7"
                    stroke="#f472b6"
                    fill="none"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <path d="M-24 -20 H24 V50 H-24Z" fill="#fde047" />
                <path d="M-24 -20 L0 -62 L24 -20Z" fill="#fde68a" />
                <path d="M-9 -45 L0 -62 L9 -45Z" fill="#334155" />
                <rect x="-24" y="38" width="48" height="12" fill="#f9a8d4" />
                <circle cx="-7" cy="2" r="3" fill="#334155" />
                <circle cx="7" cy="2" r="3" fill="#334155" />
                <path
                  d="M-5 11 Q0 16 5 11"
                  stroke="#334155"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
                <circle cx="-14" cy="8" r="3" fill="#fda4af" opacity=".8" />
                <circle cx="14" cy="8" r="3" fill="#fda4af" opacity=".8" />
              </g>
            </svg>
            <span className="wordmark">
              <span className="wordmark-primary">Launchpad</span>
              <span className="wordmark-secondary">Learning</span>
            </span>
          </span>
          <nav className="steam-topnav" aria-label="Primary">
            <a className="steam-topnav-link active" href="#featured">
              Featured
            </a>
            <a className="steam-topnav-link" href="#all">
              All Games
            </a>
          </nav>
        </div>
      </header>

      <main className="steam-main">
        <FeaturedCarousel games={GAMES} />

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
        <p>Launchpad Learning — free, offline-capable, made for kids.</p>
        <p className="steam-footer-version">v{APP_VERSION}</p>
      </footer>
    </div>
  );
}
