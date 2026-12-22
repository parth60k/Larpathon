import Phaser from 'phaser';
import { gameBus } from '../events/GameBus';

export class TitleScene extends Phaser.Scene {
  private unsubscribers: Array<() => void> = [];
  private fanShadow?: Phaser.GameObjects.Image;
  private bg?: Phaser.GameObjects.Graphics;
  private static pendingStart = false;

  public static requestStartBeforeReady(): void {
    TitleScene.pendingStart = true;
  }

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#e9d7b8');
    this.bg = this.add.graphics();
    this.fanShadow = this.add
      .image(this.scale.width * 0.5, this.scale.height * 0.5, 'prop_fan_shadow')
      .setAlpha(0.08)
      .setScale(2.1);

    this.drawBackdrop(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size): void => {
      this.drawBackdrop(gameSize.width, gameSize.height);
      this.fanShadow?.setPosition(gameSize.width * 0.5, gameSize.height * 0.5);
    };
    this.scale.on('resize', onResize);

    const offStart = gameBus.on('ui:start-game', () => {
      TitleScene.pendingStart = false;
      this.scene.start('HostelScene');
    });
    this.unsubscribers.push(offStart);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      for (const unsub of this.unsubscribers) {
        unsub();
      }
      this.unsubscribers = [];
    });

    if (TitleScene.pendingStart) {
      TitleScene.pendingStart = false;
      this.scene.start('HostelScene');
      return;
    }

    gameBus.emit('scene:title-ready', undefined);
  }

  private drawBackdrop(width: number, height: number): void {
    if (!this.bg) return;
    this.bg.clear();

    // Warm terrazzo floor backdrop behind the title overlay
    this.bg.fillStyle(0xf2e3c8, 1);
    this.bg.fillRect(0, 0, width, height);

    // Very subtle tile lines
    this.bg.lineStyle(1, 0xd8c39e, 0.22);
    for (let x = 0; x < width; x += 72) {
      this.bg.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += 72) {
      this.bg.lineBetween(0, y, width, y);
    }

    // Warm woven dhurrie motif in center
    this.bg.fillStyle(0xcf7254, 0.3);
    this.bg.fillRoundedRect(width * 0.18, height * 0.2, width * 0.64, height * 0.6, 24);
    this.bg.lineStyle(3, 0x2d221c, 0.2);
    this.bg.strokeRoundedRect(width * 0.18, height * 0.2, width * 0.64, height * 0.6, 24);
  }

  public update(_time: number, delta: number): void {
    if (this.fanShadow) {
      this.fanShadow.rotation += delta * 0.0011;
    }
  }
}
