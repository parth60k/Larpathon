import Phaser from 'phaser';
import { generateLocationTextures } from '../assets/LocationArt';
import { generatePlaceholderTextures } from '../assets/PlaceholderArt';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  public create(): void {
    // Phase 1 uses clearly marked procedural placeholder art matching docs/ART_DIRECTION.md.
    // Final illustrated assets will load from public/assets/ in subsequent phases.
    generatePlaceholderTextures(this);
    generateLocationTextures(this);
    this.scene.start('TitleScene');
  }
}
