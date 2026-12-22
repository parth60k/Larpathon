import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ChaiScene } from './scenes/ChaiScene';
import { EndingScene } from './scenes/EndingScene';
import { HostelScene } from './scenes/HostelScene';
import { MessScene } from './scenes/MessScene';
import { PreloadScene } from './scenes/PreloadScene';
import { TerraceScene } from './scenes/TerraceScene';
import { TitleScene } from './scenes/TitleScene';

export function createGameConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#5c4639',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: window.innerWidth,
      height: window.innerHeight
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false
      }
    },
    scene: [
      BootScene,
      PreloadScene,
      TitleScene,
      HostelScene,
      MessScene,
      ChaiScene,
      TerraceScene,
      EndingScene
    ]
  };
}
