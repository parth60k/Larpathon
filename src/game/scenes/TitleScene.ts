import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { gameBus } from '../events/GameBus';
import { gameState } from '../systems/GameState';

const INK = 0x2d221c;

export class TitleScene extends Phaser.Scene {
  private unsubscribers: Array<() => void> = [];
  private bg?: Phaser.GameObjects.Graphics;
  private lampGlow?: Phaser.GameObjects.Arc;
  private static pendingAction: 'new' | 'continue' | null = null;

  public static requestStartBeforeReady(kind: 'new' | 'continue' = 'new'): void {
    TitleScene.pendingAction = kind;
  }

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#f4e8d2');
    this.bg = this.add.graphics();
    this.lampGlow = this.add
      .circle(this.scale.width * 0.74, this.scale.height * 0.42, 165, 0xffc971, 0.22)
      .setDepth(2);

    this.drawEditorialCover(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size): void => {
      this.drawEditorialCover(gameSize.width, gameSize.height);
      this.lampGlow?.setPosition(gameSize.width * 0.74, gameSize.height * 0.42);
    };
    this.scale.on('resize', onResize);

    const launchTargetScene = (): void => {
      const loc = gameState.getState().currentLocation;
      if (loc === 'mess') this.scene.start('MessScene');
      else if (loc === 'chai') this.scene.start('ChaiScene');
      else if (loc === 'terrace') this.scene.start('TerraceScene');
      else this.scene.start('HostelScene');
    };

    const offIntroComplete = gameBus.on('ui:intro-complete', () => {
      TitleScene.pendingAction = null;
      this.scene.start('HostelScene');
    });

    const offContinue = gameBus.on('ui:continue-game', () => {
      TitleScene.pendingAction = null;
      if (gameState.loadSavedRun()) {
        launchTargetScene();
      } else {
        this.scene.start('HostelScene');
      }
    });

    const offLegacyStart = gameBus.on('ui:start-game', () => {
      TitleScene.pendingAction = null;
      this.scene.start('HostelScene');
    });

    this.unsubscribers.push(offIntroComplete, offContinue, offLegacyStart);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      for (const unsub of this.unsubscribers) unsub();
      this.unsubscribers = [];
    });

    if (TitleScene.pendingAction === 'new') {
      TitleScene.pendingAction = null;
      this.scene.start('HostelScene');
      return;
    }

    if (TitleScene.pendingAction === 'continue') {
      TitleScene.pendingAction = null;
      if (gameState.loadSavedRun()) {
        launchTargetScene();
        return;
      }
      this.scene.start('HostelScene');
      return;
    }

    gameBus.emit('scene:title-ready', undefined);
    audioManager.playTrack('title');
  }

  private drawEditorialCover(width: number, height: number): void {
    if (!this.bg) return;
    const g = this.bg;
    g.clear();

    // Warm editorial paper canvas
    g.fillStyle(0xf4e8d2, 1);
    g.fillRect(0, 0, width, height);

    // Subtle notebook margin rule & paper grain speckles
    g.lineStyle(1, 0xd8c3a0, 0.35);
    g.lineBetween(width * 0.56, 48, width * 0.56, height - 48);

    // Right-hand illustrated hostel desk & sunset window vignette
    const vx = Math.max(width * 0.6, 540);
    const vw = Math.min(width - vx - 48, 460);
    const vy = Math.max(height * 0.14, 70);
    const vh = Math.min(height * 0.72, 520);

    if (vw > 160) {
      // Framed editorial illustration box
      g.fillStyle(0xe8d4b3, 1);
      g.fillRoundedRect(vx, vy, vw, vh, 12);
      g.lineStyle(3, INK, 1);
      g.strokeRoundedRect(vx, vy, vw, vh, 12);

      // Sunset hostel window inside illustration
      const wx = vx + vw * 0.14;
      const wy = vy + vh * 0.1;
      const ww = vw * 0.72;
      const wh = vh * 0.42;

      g.fillStyle(0xd96e59, 1);
      g.fillRect(wx, wy, ww, wh * 0.36);
      g.fillStyle(0xf6a962, 1);
      g.fillRect(wx, wy + wh * 0.36, ww, wh * 0.34);
      g.fillStyle(0xffe19c, 1);
      g.fillRect(wx, wy + wh * 0.7, ww, wh * 0.3);

      // Setting sun & distant hostel roofline silhouette
      g.fillStyle(0xfff5d6, 0.92);
      g.fillCircle(wx + ww * 0.64, wy + wh * 0.68, Math.min(ww, wh) * 0.16);
      g.fillStyle(0x4a3342, 0.72);
      g.fillRect(wx + ww * 0.08, wy + wh * 0.68, ww * 0.18, wh * 0.32);
      g.fillRect(wx + ww * 0.3, wy + wh * 0.78, ww * 0.16, wh * 0.22);
      g.fillRect(wx + ww * 0.76, wy + wh * 0.62, ww * 0.18, wh * 0.38);

      // Window iron grille
      g.lineStyle(2.5, INK, 1);
      g.strokeRect(wx, wy, ww, wh);
      for (let i = 1; i < 4; i += 1) {
        g.lineBetween(wx + (ww * i) / 4, wy, wx + (ww * i) / 4, wy + wh);
      }
      g.lineBetween(wx, wy + wh * 0.5, wx + ww, wy + wh * 0.5);

      // Wooden hostel desk surface at bottom of illustration
      const dy = vy + vh * 0.66;
      g.fillStyle(0xb67b4b, 1);
      g.fillRect(vx + 3, dy, vw - 6, vh - (dy - vy) - 3);
      g.lineStyle(2.5, INK, 1);
      g.lineBetween(vx, dy, vx + vw, dy);

      // Open laptop silhouette glowing softly
      const lx = vx + vw * 0.22;
      const ly = dy - 38;
      g.fillStyle(0x303945, 1);
      g.fillRoundedRect(lx, ly, 118, 72, 6);
      g.lineStyle(2.4, INK, 1);
      g.strokeRoundedRect(lx, ly, 118, 72, 6);
      g.fillStyle(0x88e0ef, 0.92);
      g.fillRect(lx + 8, ly + 8, 102, 48);

      // Steaming cutting chai glass + stacked notebooks
      g.fillStyle(0xc97b38, 1);
      g.fillRoundedRect(lx + 150, dy + 16, 26, 34, 4);
      g.lineStyle(2.2, INK, 1);
      g.strokeRoundedRect(lx + 150, dy + 16, 26, 34, 4);
      g.fillStyle(0xfff5e4, 0.9);
      g.fillRect(lx + 154, dy + 20, 18, 8);

      // Notebook stack
      g.fillStyle(0x4b7f8c, 1);
      g.fillRoundedRect(vx + vw * 0.14, dy + 48, 86, 22, 4);
      g.strokeRoundedRect(vx + vw * 0.14, dy + 48, 86, 22, 4);
      g.fillStyle(0xfff8eb, 1);
      g.fillRoundedRect(vx + vw * 0.17, dy + 34, 80, 18, 3);
      g.strokeRoundedRect(vx + vw * 0.17, dy + 34, 80, 18, 3);
    }
  }

  public update(time: number): void {
    if (this.lampGlow) {
      this.lampGlow.setAlpha(0.18 + Math.sin(time * 0.002) * 0.04);
    }
  }
}
