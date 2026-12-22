import Phaser from 'phaser';
import type { InteractableId } from '../../data/locales';
import { gameBus } from '../events/GameBus';

export interface InteractableTarget {
  id: InteractableId;
  kind: 'npc' | 'object';
  x: number;
  y: number;
  radius: number;
}

export class InteractionManager {
  private targets: InteractableTarget[] = [];
  private activeTarget: InteractableTarget | null = null;
  private ring: Phaser.GameObjects.Image;
  private locked = false;
  private keyE: Phaser.Input.Keyboard.Key;
  private keySpace: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene) {
    this.ring = scene.add.image(0, 0, 'prop_interact_ring').setDepth(12).setVisible(false);

    const keyboard = scene.input.keyboard;
    if (!keyboard) {
      throw new Error('Phaser keyboard input plugin is unavailable.');
    }

    this.keyE = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keySpace = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  public register(target: InteractableTarget): void {
    this.targets.push(target);
  }

  public setLocked(locked: boolean): void {
    this.locked = locked;
    if (locked) {
      this.ring.setVisible(false);
    }
  }

  public update(playerX: number, playerY: number, time: number): void {
    if (this.locked) {
      // Clear JustDown state while dialogue/settings are open so closing doesn't immediately re-trigger
      Phaser.Input.Keyboard.JustDown(this.keyE);
      Phaser.Input.Keyboard.JustDown(this.keySpace);
      return;
    }

    let closest: InteractableTarget | null = null;
    let closestDist = Number.POSITIVE_INFINITY;

    for (const target of this.targets) {
      const dist = Phaser.Math.Distance.Between(playerX, playerY, target.x, target.y);
      if (dist <= target.radius && dist < closestDist) {
        closest = target;
        closestDist = dist;
      }
    }

    if (closest?.id !== this.activeTarget?.id) {
      this.activeTarget = closest;
      gameBus.emit(
        'interaction:prompt',
        closest ? { id: closest.id, kind: closest.kind } : null
      );
    }

    if (this.activeTarget) {
      const pulse = 1 + Math.sin(time * 0.006) * 0.07;
      this.ring
        .setPosition(this.activeTarget.x, this.activeTarget.y + 12)
        .setScale(pulse)
        .setVisible(true);

      if (
        Phaser.Input.Keyboard.JustDown(this.keyE) ||
        Phaser.Input.Keyboard.JustDown(this.keySpace)
      ) {
        gameBus.emit('dialogue:open', this.activeTarget.id);
      }
    } else {
      this.ring.setVisible(false);
    }
  }

  public clear(): void {
    this.activeTarget = null;
    this.ring.setVisible(false);
    gameBus.emit('interaction:prompt', null);
  }
}
