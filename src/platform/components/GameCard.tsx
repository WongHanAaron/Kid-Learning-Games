// GameCard: an accessible game tile. Clicking navigates to /games/:id.
import { useNavigate } from 'react-router-dom';
import type { GameMeta } from '@/platform/data/types';

export function GameCard({ meta }: { meta: GameMeta }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="game-card"
      role="button"
      aria-label={meta.title}
      data-testid={`game-card-${meta.id}`}
      onClick={() => navigate(`/games/${meta.id}`)}
    >
      <span className="game-card-icon" aria-hidden>
        🎮
      </span>
      <span className="game-card-title">{meta.title}</span>
      <span className="game-card-desc">{meta.description}</span>
    </button>
  );
}
