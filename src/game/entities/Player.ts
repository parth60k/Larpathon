import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';

interface MovementKeys {
  w: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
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
  switch (event.key) {
    case 'w':
    case 'W':
      return 'KeyW';
    case 'a':
    case 'A':
      return 'KeyA';
    case 's':
    case 'S':
      return 'KeyS';
    case 'd':
    case 'D':
      return 'KeyD';
    case 'ArrowUp':
    case 'ArrowDown':
    case 'ArrowLeft':
    case 'ArrowRight':
      return event.key;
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
  private idleTimer = 0;
  private idleFrame = false;

  private onKeyDown: (event: KeyboardEvent) => void;
  private onKeyUp: (event: KeyboardEvent) => void;
  private onWindowBlur: () => void;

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

    this.cursors = keyboard.createCursorKeys();
    this.wasd = {
      w: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
      a: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
      s: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, false),
      d: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, false)
    };

    // Direct window key tracker ensures WASD & arrows work regardless of canvas focus,
    // Caps Lock, or Phaser capture edge cases.
    this.onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      const code = normalizeMovementCode(event);
      if (!code) return;
      if (code.startsWith('Arrow')) {
        event.preventDefault();
      }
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

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);

    this.updateDepth();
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
      const length = Math.hypot(vx, vy);
      vx = (vx / length) * this.speed;
      vy = (vy / length) * this.speed;

      if (vx < -5) this.sprite.setFlipX(true);
      else if (vx > 5) this.sprite.setFlipX(false);

      this.walkTimer += delta * 0.014;
      const bounce = Math.abs(Math.sin(this.walkTimer));
      this.sprite.setAngle(Math.sin(this.walkTimer) * 3.2);
      this.sprite.setScale(1 - bounce * 0.03, 1 + bounce * 0.04);
      if (this.idleFrame) {
        this.idleFrame = false;
        this.sprite.setTexture(CHARACTERS.player.textureKey);
      }
    } else {
      this.sprite.setAngle(0);
      this.sprite.setScale(1, 1);
      this.idleTimer += delta;
      if (this.idleTimer >= 620) {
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
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    this.pressedCodes.clear();
  }
}
