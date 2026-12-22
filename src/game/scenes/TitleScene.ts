import Phaser from 'phaser';
import { gameBus } from '../events/GameBus';

export class TitleScene extends Phaser.Scene {
  private unsubscribers: Array<() => void> = [];
  private fan?: Phaser.GameObjects.Image;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#e9d7b8');

    const bg = this.add.graphics();
    // Warm tiled hostel floor backdrop behind the title overlay
    bg.fillStyle(0xf1e2c6, 1);
    bg.fillRect(0, 0, width, height);

    bg.lineStyle(1, 0xddcaa7, 0.7);
    for (let x = 0; x < width; x += 64) {
      bg.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += 64) {
      bg.lineBetween(0, y, width, y);
    }

    // Warm rug motif in the background
    bg.fillStyle(0xc96a4b, 0.35);
    bg.fillRoundedRect(width * 0.2, height * 0.22, width * 0.6, height * 0.56, 24);
    bg.lineStyle(4, 0x2d221c, 0.25);
    bg.strokeRoundedRect(width * 0.2, height * 0.22, width * 0.6, height * 0.56, 24);

    // Subtle spinning ceiling fan silhouette
    this.fan = this.add
      .image(width * 0.5, height * 0.5, 'prop_fan')
      .setAlpha(0.28)
      .setScale(1.8);

    const offStart = gameBus.on('ui:start-game', () => {
      this.scene.start('HostelScene');
    });
    this.unsubscribers.push(offStart);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const unsub of this.unsubscribers) {
        unsub();
      }
      this.unsubscribers = [];
    });

    gameBus.emit('scene:title-ready', undefined);
  }

  public update(_time: number, delta: number): void {
    if (this.fan) {
      this.fan.rotation += delta * 0.0012;
    }
  }
}
