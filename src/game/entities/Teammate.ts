import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import { getLocale, type Language } from '../../data/locales';
import { gameState } from '../systems/GameState';

export type TeammateId = 'gamer' | 'loverboy' | 'vibeManager';

export class Teammate {
  public readonly id: TeammateId;
  public readonly sprite: Phaser.Physics.Arcade.Sprite;
  private label: Phaser.GameObjects.Text;
  private baseKey: string;
  private baseY: number;
  private idlePeriodMs: number;
  private phaseOffsetMs: number;
  private lastIdleToggle = false;
  private currentLanguage: Language;

  constructor(scene: Phaser.Scene, id: TeammateId, language: Language) {
    this.id = id;
    this.currentLanguage = language;
    const def = CHARACTERS[id];
    this.baseKey = def.textureKey;
    this.baseY = def.spawnY;

    // Distinct gentle idle tempos so NPCs don't move in mechanical unison
    this.idlePeriodMs = id === 'gamer' ? 480 : id === 'loverboy' ? 680 : 820;
    this.phaseOffsetMs = id === 'gamer' ? 0 : id === 'loverboy' ? 210 : 430;

    this.sprite = scene.physics.add.sprite(def.spawnX, def.spawnY, def.textureKey);
    // Foot-anchored origin for clean Y-sorting
    this.sprite.setOrigin(0.5, 0.9);
    this.sprite.setImmovable(true);
    this.sprite.setDepth(100 + Math.round(def.spawnY));

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(36, 20);
    body.setOffset(28, 82);

    this.label = scene.add
      .text(def.spawnX, def.spawnY - 104, '', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12.5px',
        fontStyle: 'bold',
        color: '#2d221c',
        backgroundColor: '#fff8eb',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5)
      .setDepth(920);

    this.refreshLabel();
  }

  public setPosition(x: number, y: number): void {
    this.baseY = y;
    this.sprite.setPosition(x, y);
    this.sprite.setDepth(100 + Math.round(y));
    this.label.setPosition(x, y - 104);
  }

  public updateLanguage(language: Language): void {
    this.currentLanguage = language;
    this.refreshLabel();
  }

  public refreshLabel(): void {
    const t = getLocale(this.currentLanguage);
    const talked = gameState.getState().talkedTo.has(this.id);
    const marker = talked ? '✓' : '💬';
    this.label.setText(`${marker} ${t.characters[this.id].name}`);
  }

  public update(time: number): void {
    const step = Math.floor((time + this.phaseOffsetMs) / this.idlePeriodMs) % 2 === 1;
    if (step !== this.lastIdleToggle) {
      this.lastIdleToggle = step;
      this.sprite.setTexture(step ? `${this.baseKey}_idle` : this.baseKey);
    }

    const sway = Math.sin((time + this.phaseOffsetMs) * 0.0028);
    this.label.setY(this.baseY - 104 + sway * 1.6);
    if (this.id === 'vibeManager') {
      this.sprite.setAngle(sway * 1.5);
    } else if (this.id === 'loverboy') {
      this.sprite.setAngle(sway * 1.1);
    }
  }
}
