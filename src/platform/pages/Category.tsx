// Category: games within a single category.
import { useParams, Link } from 'react-router-dom';
import { CATEGORIES, getGamesByCategory } from '@/platform/data/registry';
import { GameCard } from '@/platform/components/GameCard';

export function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const category = CATEGORIES.find((c) => c.id === id);
  const games = id ? getGamesByCategory(id) : [];

  return (
    <div className="category">
      <h1>{category ? `${category.icon} ${category.label}` : 'Category'}</h1>
      <Link to="/" className="back-link">
        ← All games
      </Link>
      <div className="game-grid" data-testid="category-game-grid">
        {games.map((meta) => (
          <GameCard key={meta.id} meta={meta} />
        ))}
      </div>
    </div>
  );
}
