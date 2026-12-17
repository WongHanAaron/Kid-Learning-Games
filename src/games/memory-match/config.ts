// Memory Match — Phaser game config. No physics needed (card flipping is
// input-driven), so a plain Canvas game.
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { PlayScene } from './scenes/PlayScene';

export function createConfig(host: HTMLElement, testMode: boolean): Phaser.Types.Core.GameConfig {
  void testMode;
  return {
    type: Phaser.CANVAS,
    parent: host,
    width: 320,
    height: 240,
    scene: [BootScene, MenuScene, PlayScene],
  };
}
