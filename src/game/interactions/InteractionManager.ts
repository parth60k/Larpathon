import Phaser from 'phaser';
import { getLocale, type InteractableId } from '../../data/locales';
import { gameBus } from '../events/GameBus';
import { gameState } from '../systems/GameState';
import { onboarding } from '../systems/OnboardingSystem';

export interface InteractableTarget {
  id: InteractableId;
  kind: 'npc' | 'object';
  x: number;
  y: number;
  ringX?: number;
  ringY?: number;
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
    // Ground-level elliptical highlight ring beneath Y-sorted characters
    this.ring = scene.add.image(0, 0, 'prop_interact_ring').setDepth(22).setVisible(false);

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
        .setPosition(
          this.activeTarget.ringX ?? this.activeTarget.x,
          this.activeTarget.ringY ?? this.activeTarget.y
        )
        .setScale(pulse)
        .setVisible(true);

      if (
        Phaser.Input.Keyboard.JustDown(this.keyE) ||
        Phaser.Input.Keyboard.JustDown(this.keySpace)
      ) {
        const id = this.activeTarget.id;
        const t = getLocale(gameState.getLanguage());
        if (id === 'return_hostel') {
          gameBus.emit('location:travel', 'hostel');
        } else if (id === 'door') {
          if (!onboarding.isFeatureUnlocked('travel')) {
            gameBus.emit('toast:show', t.onboarding.lockedTravelToast);
          } else {
            gameBus.emit('activity:open', 'travel');
          }
        } else if ((id === 'bed' || id === 'phone') && !onboarding.isFeatureUnlocked('breaks')) {
          gameBus.emit('toast:show', t.onboarding.lockedBreakToast);
        } else if (
          id === 'laptop' ||
          id === 'bed' ||
          id === 'phone' ||
          id === 'mess_counter' ||
          id === 'chai_counter' ||
          id === 'terrace_bench'
        ) {
          gameBus.emit('activity:open', id);
        } else {
          gameBus.emit('dialogue:open', id);
        }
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
