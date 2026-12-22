import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';

interface MovementKeys {
  w: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
}

export class Player {
  public readonly sprite: Phaser.Physics.Arcade.Sprite;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: MovementKeys;
  private speed = 225;
  private movementLocked = false;
  private walkTimer = 0;
  private idleTimer = 0;
  private idleFrame = false;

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

    this.cursors = keyboard.createCursorKeys();
    this.wasd = {
      w: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
    };

    this.updateDepth();
  }

  public setMovementLocked(locked: boolean): void {
    this.movementLocked = locked;
    if (locked) {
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

    if (this.cursors.left.isDown || this.wasd.a.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.d.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.w.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.s.isDown) vy += 1;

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
}
