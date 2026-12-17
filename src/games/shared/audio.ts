// AudioManager: shared audio. Loads and plays named sounds, with volume tied
// to platform settings. Phaser's audio is created per-scene; this wraps it so
// game scenes call audio.play('correct') without managing the Phaser audio
// system directly.
import Phaser from 'phaser';
import type { GameSettings } from './types';

export class AudioManager {
  private scene: Phaser.Scene;
  private enabled: boolean;

  constructor(scene: Phaser.Scene, settings: GameSettings) {
    this.scene = scene;
    this.enabled = settings.sound;
  }

  play(name: string): void {
    if (!this.enabled) return;
    // No-op if the sound isn't loaded (e.g. test mode without assets).
    const sound = this.scene.sound as unknown as { exists?: (n: string) => boolean };
    if (sound.exists && sound.exists(name)) {
      this.scene.sound.play(name);
    }
  }

  setVolume(v: number): void {
    this.scene.sound.setVolume(v);
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }
}
