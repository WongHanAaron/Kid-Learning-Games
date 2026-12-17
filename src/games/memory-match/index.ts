// Memory Match — game factory. The platform calls createGame(options) and gets
// a GameHandle. Attaches options to the game instance so BaseScene can read it.
import Phaser from 'phaser';
import type { GameOptions, GameHandle } from '@/games/shared/types';
import { type GameWithOptions } from '@/games/shared/BaseScene';
import { createConfig } from './config';

export default function createGame(options: GameOptions): GameHandle {
  const game = new Phaser.Game(
    createConfig(options.host, options.testMode ?? false)
  ) as GameWithOptions;
  game.options = options;
  return {
    game,
    destroy: () => {
      game.destroy(true);
    },
  };
}
