import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import { getLocale, type Language } from '../../data/locales';

export type TeammateId = 'gamer' | 'loverboy' | 'vibeManager';

export class Teammate {
  public readonly id: TeammateId;
  public readonly sprite: Phaser.Physics.Arcade.Sprite;
  private label: Phaser.GameObjects.Text;
  private baseY: number;
  private bobOffset: number;

  constructor(scene: Phaser.Scene, id: TeammateId, language: Language) {
    this.id = id;
    const def = CHARACTERS[id];
    this.baseY = def.spawnY;
    this.bobOffset = Math.random() * Math.PI * 2;

    this.sprite = scene.physics.add.sprite(def.spawnX, def.spawnY, def.textureKey);
    this.sprite.setDepth(19);
    this.sprite.setImmovable(true);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(38, 30);
    body.setOffset(17, 28);

    this.label = scene.add
      .text(def.spawnX, def.spawnY - 44, '', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2d221c',
        backgroundColor: '#fff8eb',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.updateLanguage(language);
  }

  public updateLanguage(language: Language): void {
    const t = getLocale(language);
    this.label.setText(t.characters[this.id].name);
  }

  public update(time: number): void {
    const offset = Math.sin(time * 0.003 + this.bobOffset) * 1.8;
    this.label.setY(this.baseY - 44 + offset);
  }
}
