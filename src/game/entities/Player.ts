import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import { gameBus, type CharacterReactionAnim } from '../events/GameBus';
import { gameState } from '../systems/GameState';
import { onboarding } from '../systems/OnboardingSystem';

interface MovementKeys {
  w: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
}

export interface PlayerInputDebugState {
  x: number;
  y: number;
  movementLocked: boolean;
  pressedCodes: string[];
  phaserWasd: { w: boolean; a: boolean; s: boolean; d: boolean };
  phaserArrows: { up: boolean; left: boolean; down: boolean; right: boolean };
}

const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight'
]);

function normalizeMovementCode(event: KeyboardEvent): string | null {
  if (MOVEMENT_CODES.has(event.code)) {
    return event.code;
  }
  switch (event.key.toLowerCase()) {
    case 'w':
      return 'KeyW';
    case 'a':
      return 'KeyA';
    case 's':
      return 'KeyS';
    case 'd':
      return 'KeyD';
    case 'arrowup':
      return 'ArrowUp';
    case 'arrowdown':
      return 'ArrowDown';
    case 'arrowleft':
      return 'ArrowLeft';
    case 'arrowright':
      return 'ArrowRight';
    default:
      return null;
  }
}

export class Player {
  public readonly sprite: Phaser.Physics.Arcade.Sprite;
  private keyboard: Phaser.Input.Keyboard.KeyboardPlugin;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: MovementKeys;
  private pressedCodes = new Set<string>();
  private speed = 225;
  private movementLocked = false;
  private walkTimer = 0;
  private movedDistance = 0;
  private idleTimer = 0;
  private idleFrame = false;

  private onKeyDown: (event: KeyboardEvent) => void;
  private onKeyUp: (event: KeyboardEvent) => void;
  private onWindowBlur: () => void;
  private onVisibilityChange: () => void;
  private unsubSurvival?: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.sprite = scene.physics.add.sprite(x, y, CHARACTERS.player.textureKey);
    // Anchor at feet so Y-sorting with furniture and NPCs is natural
    this.sprite.setOrigin(0.5, 0.9);
    this.sprite.setCollideWorldBounds(true);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(34, 20);
    body.setOffset(29, 82);

    const keyboard = scene.input.keyboard;
    if (!keyboard) {
      throw new Error('Phaser keyboard input plugin is unavailable.');
    }
    this.keyboard = keyboard;
    this.keyboard.enabled = true;

    // Enable capture on both Arrow keys and WASD so browser shortcuts never steal WASD
    this.cursors = keyboard.createCursorKeys();
    this.wasd = {
      w: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, true),
      a: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, true),
      s: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, true),
      d: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, true)
    };

    // Capture-phase window key tracker handles event.code + case-insensitive event.key
    // so WASD works under Caps Lock, Shift, non-Latin IME, or focus quirks.
    this.onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const code = normalizeMovementCode(event);
      if (!code) return;
      this.pressedCodes.add(code);
    };

    this.onKeyUp = (event: KeyboardEvent) => {
      const code = normalizeMovementCode(event);
      if (code) {
        this.pressedCodes.delete(code);
      }
    };

    this.onWindowBlur = () => {
      this.clearInputState();
    };

    this.onVisibilityChange = () => {
      if (document.hidden) {
        this.clearInputState();
      }
    };

    window.addEventListener('keydown', this.onKeyDown, { capture: true });
    window.addEventListener('keyup', this.onKeyUp, { capture: true });
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    this.unsubSurvival = gameBus.on('survival:cue', (cue) => {
      if (cue === 'hunger_low' || cue === 'hunger_critical') {
        this.playReaction('sad');
      } else {
        this.playReaction('serious');
      }
    });

    this.updateDepth();
  }

  public getDebugState(): PlayerInputDebugState {
    return {
      x: Math.round(this.sprite.x),
      y: Math.round(this.sprite.y),
      movementLocked: this.movementLocked,
      pressedCodes: Array.from(this.pressedCodes),
      phaserWasd: {
        w: this.wasd.w.isDown,
        a: this.wasd.a.isDown,
        s: this.wasd.s.isDown,
        d: this.wasd.d.isDown
      },
      phaserArrows: {
        up: this.cursors.up.isDown,
        left: this.cursors.left.isDown,
        down: this.cursors.down.isDown,
        right: this.cursors.right.isDown
      }
    };
  }

  public clearInputState(): void {
    this.pressedCodes.clear();
    this.keyboard.resetKeys();
  }

  public setMovementLocked(locked: boolean): void {
    this.movementLocked = locked;
    if (locked) {
      this.clearInputState();
      this.sprite.setVelocity(0, 0);
      this.sprite.setAngle(0);
      this.sprite.setScale(1, 1);
    }
  }

  public updateDepth(): void {
    this.sprite.setDepth(100 + Math.round(this.sprite.y));
  }

  public playReaction(anim: CharacterReactionAnim): void {
    const scene = this.sprite.scene;
    if (!scene?.tweens) return;
    const baseY = this.sprite.y;

    if (anim === 'smile' || anim === 'excited' || anim === 'laugh') {
      scene.tweens.add({
        targets: this.sprite,
        y: baseY - 10,
        duration: 130,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeOut'
      });
    } else if (anim === 'reassure') {
      scene.tweens.add({
        targets: this.sprite,
        scaleX: 1.08,
        scaleY: 0.94,
        duration: 180,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });
    } else if (anim === 'tease') {
      scene.tweens.add({
        targets: this.sprite,
        angle: { from: -7, to: 7 },
        duration: 110,
        yoyo: true,
        repeat: 1,
        onComplete: () => this.sprite.setAngle(0)
      });
    } else if (anim === 'serious') {
      scene.tweens.add({
        targets: this.sprite,
        scaleY: 1.07,
        duration: 180,
        yoyo: true,
        ease: 'Quad.easeOut'
      });
    }
  }

  public update(delta: number): void {
    if (this.movementLocked) {
      this.sprite.setVelocity(0, 0);
      this.updateDepth();
      return;
    }

    let vx = 0;
    let vy = 0;

    const leftDown =
      this.cursors.left.isDown ||
      this.wasd.a.isDown ||
      this.pressedCodes.has('ArrowLeft') ||
      this.pressedCodes.has('KeyA');
    const rightDown =
      this.cursors.right.isDown ||
      this.wasd.d.isDown ||
      this.pressedCodes.has('ArrowRight') ||
      this.pressedCodes.has('KeyD');
    const upDown =
      this.cursors.up.isDown ||
      this.wasd.w.isDown ||
      this.pressedCodes.has('ArrowUp') ||
      this.pressedCodes.has('KeyW');
    const downDown =
      this.cursors.down.isDown ||
      this.wasd.s.isDown ||
      this.pressedCodes.has('ArrowDown') ||
      this.pressedCodes.has('KeyS');

    if (leftDown) vx -= 1;
    if (rightDown) vx += 1;
    if (upDown) vy -= 1;
    if (downDown) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const st = gameState.getState();
      const effectiveSpeed = st.player.energy < 20 ? this.speed * 0.86 : this.speed;
      const length = Math.hypot(vx, vy);
      vx = (vx / length) * effectiveSpeed;
      vy = (vy / length) * effectiveSpeed;

      if (vx < -5) this.sprite.setFlipX(true);
      else if (vx > 5) this.sprite.setFlipX(false);

      this.walkTimer += delta * 0.014;
      this.movedDistance += (effectiveSpeed * delta) / 1000;
      if (this.movedDistance >= 36) {
        onboarding.recordMovement();
      }
      const bounce = Math.abs(Math.sin(this.walkTimer));
      this.sprite.setAngle(Math.sin(this.walkTimer) * 3.2);
      this.sprite.setScale(1 - bounce * 0.03, 1 + bounce * 0.04);
      if (this.idleFrame) {
        this.idleFrame = false;
        this.sprite.setTexture(CHARACTERS.player.textureKey);
      }
    } else {
      const st = gameState.getState();
      const idleInterval = st.player.energy < 35 ? 960 : 620;
      this.sprite.setAngle(0);
      this.sprite.setScale(1, st.player.energy < 20 ? 0.96 : 1);
      this.idleTimer += delta;
      if (this.idleTimer >= idleInterval) {
        this.idleTimer = 0;
        this.idleFrame = !this.idleFrame;
        this.sprite.setTexture(
          this.idleFrame ? `${CHARACTERS.player.textureKey}_idle` : CHARACTERS.player.textureKey
        );
      }
    }

    this.sprite.setVelocity(vx, vy);
    this.updateDepth();
  }

  public destroy(): void {
    this.unsubSurvival?.();
    window.removeEventListener('keydown', this.onKeyDown, { capture: true });
    window.removeEventListener('keyup', this.onKeyUp, { capture: true });
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.pressedCodes.clear();
  }
}
