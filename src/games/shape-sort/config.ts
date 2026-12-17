// Shape Sort — Phaser game config. Arcade physics, no gravity (top-down drag).
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { PlayScene } from './scenes/PlayScene';

export function createConfig(host: HTMLElement, testMode: boolean): Phaser.Types.Core.GameConfig {
  // testMode is read by scenes (BootScene skips the menu); the config itself
  // is identical for now. Kept in the signature for the contract.
  void testMode;
  return {
    type: Phaser.CANVAS,
    parent: host,
    width: 320,
    height: 240,
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 } },
    },
    // Each scene class sets its own key via `super('Key')` in its constructor
    // (Phaser's Scene constructor treats a leading string as the key). Without
    // that, the SceneManager assigns every scene the key 'default' and they
    // collide.
    scene: [BootScene, MenuScene, PlayScene],
  };
}
