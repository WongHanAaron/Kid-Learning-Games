// Home: browse all games. Renders category tabs (navigate to /category/:id)
// and a grid of every game card.
import { GAMES } from '@/platform/data/registry';
import { CategoryNav } from '@/platform/components/CategoryNav';
import { GameCard } from '@/platform/components/GameCard';

export function HomePage() {
  return (
    <div className="home">
      <h1>Learning Games</h1>
      <CategoryNav active={null} />
      <div className="game-grid" data-testid="game-grid">
        {GAMES.map((meta) => (
          <GameCard key={meta.id} meta={meta} />
        ))}
      </div>
    </div>
  );
}
