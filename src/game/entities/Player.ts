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
  private speed = 230;
  private movementLocked = false;
  private walkTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.sprite = scene.physics.add.sprite(x, y, CHARACTERS.player.textureKey);
    this.sprite.setDepth(20);
    this.sprite.setCollideWorldBounds(true);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(34, 28);
    body.setOffset(19, 30);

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
  }

  public setMovementLocked(locked: boolean): void {
    this.movementLocked = locked;
    if (locked) {
      this.sprite.setVelocity(0, 0);
      this.sprite.setAngle(0);
    }
  }

  public update(delta: number): void {
    if (this.movementLocked) {
      this.sprite.setVelocity(0, 0);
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

      this.walkTimer += delta * 0.015;
      this.sprite.setAngle(Math.sin(this.walkTimer) * 4);
    } else {
      this.sprite.setAngle(0);
    }

    this.sprite.setVelocity(vx, vy);
  }
}
