// GameShell: chrome around the canvas host — exit/pause buttons + HUD.
// The canvas host div is passed as children so the Phaser game mounts inside.
import { useNavigate } from 'react-router-dom';
import { HUD } from './HUD';

export function GameShell({
  title,
  score,
  level,
  children,
}: {
  title: string;
  score: number;
  level: number;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="game-shell">
      <div className="game-shell-bar">
        <button type="button" className="shell-btn" data-testid="shell-exit" onClick={() => navigate('/')}>
          Exit
        </button>
        <h1 className="shell-title">{title}</h1>
        <HUD score={score} level={level} />
      </div>
      {children}
    </div>
  );
}
