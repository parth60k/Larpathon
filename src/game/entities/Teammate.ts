import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import { getLocale, type Language } from '../../data/locales';
import type { CharacterReactionAnim } from '../events/GameBus';
import { gameState } from '../systems/GameState';

export type TeammateId = 'gamer' | 'loverboy' | 'vibeManager';

export class Teammate {
  public readonly id: TeammateId;
  public readonly sprite: Phaser.Physics.Arcade.Sprite;
  private label: Phaser.GameObjects.Text;
  private baseKey: string;
  private baseX: number;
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
    this.baseX = def.spawnX;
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
    this.baseX = x;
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
    const prefix = talked ? '' : '• ';
    this.label.setText(`${prefix}${t.characters[this.id].name}`);
  }

  public playReaction(anim: CharacterReactionAnim): void {
    const scene = this.sprite.scene;
    if (!scene?.tweens) return;
    const baseX = this.sprite.x;
    const baseY = this.baseY;

    if (anim === 'excited' || anim === 'laugh' || anim === 'smile') {
      scene.tweens.add({
        targets: this.sprite,
        y: baseY - (anim === 'excited' ? 14 : 9),
        duration: 140,
        yoyo: true,
        repeat: anim === 'laugh' ? 2 : 1,
        ease: 'Sine.easeOut',
        onComplete: () => this.sprite.setY(baseY)
      });
    } else if (anim === 'annoyed') {
      scene.tweens.add({
        targets: this.sprite,
        x: baseX + 7,
        duration: 65,
        yoyo: true,
        repeat: 3,
        ease: 'Linear',
        onComplete: () => this.sprite.setX(baseX)
      });
    } else if (anim === 'sad') {
      scene.tweens.add({
        targets: this.sprite,
        scaleY: 0.9,
        y: baseY + 5,
        duration: 240,
        yoyo: true,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.sprite.setScale(1, 1);
          this.sprite.setY(baseY);
        }
      });
    }
  }

  public update(time: number): void {
    const urgency = gameState.getState().urgencyStage;
    const tempoScale = urgency === 3 ? 0.42 : urgency === 2 ? 0.68 : 1.0;
    const effectivePeriod = Math.max(180, Math.round(this.idlePeriodMs * tempoScale));

    const step = Math.floor((time + this.phaseOffsetMs) / effectivePeriod) % 2 === 1;
    if (step !== this.lastIdleToggle) {
      this.lastIdleToggle = step;
      this.sprite.setTexture(step ? `${this.baseKey}_idle` : this.baseKey);
    }

    const swaySpeed = urgency === 3 ? 0.0085 : urgency === 2 ? 0.005 : 0.0028;
    const sway = Math.sin((time + this.phaseOffsetMs) * swaySpeed);
    this.label.setY(this.baseY - 104 + sway * (urgency === 3 ? 3.2 : 1.6));

    if (urgency === 3) {
      // Full panic mode: distinct per-character frantic animations!
      if (this.id === 'gamer') {
        const pace = Math.sin(time * 0.006) * 14;
        this.sprite.setX(this.baseX + pace);
        this.label.setX(this.baseX + pace);
        this.sprite.setAngle(Math.cos(time * 0.012) * 3.5);
      } else if (this.id === 'loverboy') {
        this.sprite.setY(this.baseY - Math.abs(Math.sin(time * 0.009)) * 7);
        this.sprite.setAngle(sway * 4.2);
      } else {
        this.sprite.setAngle(sway * 5.2);
        this.sprite.setY(this.baseY - Math.abs(Math.cos(time * 0.0075)) * 5);
      }
    } else if (urgency === 2) {
      this.sprite.setX(this.baseX);
      this.label.setX(this.baseX);
      this.sprite.setAngle(sway * 2.6);
    } else {
      if (this.id === 'vibeManager') {
        this.sprite.setAngle(sway * 1.5);
      } else if (this.id === 'loverboy') {
        this.sprite.setAngle(sway * 1.1);
      }
    }
  }
}
