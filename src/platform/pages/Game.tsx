// Game: mounts a Phaser game into a host div. Phase 4 wires the real factory,
// onEvent routing (score→HUD, save→progress, win→progress, exit→back),
// IndexedDB save loading, and GameShell/HUD chrome.
import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getGameById } from '@/platform/data/registry';
import { parseTestParams } from '@/games/shared/determinism';
import { loadSave, save, recordWin } from '@/platform/state/progress';
import { GameShell } from '@/platform/components/GameShell';
import type { GameHandle, GameEvent } from '@/games/shared/types';

export function GamePage() {
  const { id } = useParams<{ id: string }>();
  const meta = id ? getGameById(id) : undefined;
  const navigate = useNavigate();
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<GameHandle | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (!meta || !hostRef.current) return;
    let cancelled = false;
    const params = parseTestParams();

    const onEvent = (event: GameEvent) => {
      if (cancelled) return;
      switch (event.type) {
        case 'score':
          setScore(event.value);
          break;
        case 'win':
          setWon(true);
          setLevel(event.level);
          void recordWin(meta.id, event.level);
          break;
        case 'save':
          void save(meta.id, event.data);
          break;
        case 'exit':
          navigate('/');
          break;
        default:
          break;
      }
    };

    void (async () => {
      const saveData = await loadSave(meta.id);
      if (cancelled || !hostRef.current) return;
      const mod = await meta.load();
      if (cancelled || !hostRef.current) return;
      handleRef.current = mod.default({
        host: hostRef.current,
        save: saveData,
        settings: { sound: false, difficulty: 'normal', kidProfile: 'default' },
        onEvent,
        testMode: params.testMode,
        seed: params.seed,
      });
    })();

    return () => {
      cancelled = true;
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, [id, meta]);

  if (!meta) {
    return (
      <div className="game-page">
        <h1>Game not found</h1>
        <Link to="/">← Back to games</Link>
      </div>
    );
  }

  return (
    <div className="game-page">
      <GameShell title={meta.title} score={score} level={level}>
        <div
          ref={hostRef}
          className="game-canvas-host"
          role="application"
          aria-label={meta.title}
          data-testid="game-canvas-host"
        />
        {won && (
          <div className="win-overlay" data-testid="win-overlay">
            <p>You win!</p>
            <Link to="/">Back to games</Link>
          </div>
        )}
      </GameShell>
    </div>
  );
}
