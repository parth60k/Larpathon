import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import { Player } from '../entities/Player';
import { Teammate, type TeammateId } from '../entities/Teammate';
import { gameBus } from '../events/GameBus';
import { InteractionManager } from '../interactions/InteractionManager';
import { gameState } from '../systems/GameState';

const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 860;
const WALL_THICKNESS = 56;
const INK = 0x2d221c;

export class HostelScene extends Phaser.Scene {
  private player!: Player;
  private teammates: Teammate[] = [];
  private interactionManager!: InteractionManager;
  private colliders!: Phaser.Physics.Arcade.StaticGroup;
  private ceilingFan!: Phaser.GameObjects.Image;
  private unsubscribers: Array<() => void> = [];
  private dialogueOpen = false;
  private settingsOpen = false;
  private escKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'HostelScene' });
  }

  public create(): void {
    this.teammates = [];
    this.dialogueOpen = false;
    this.settingsOpen = false;

    this.physics.world.setBounds(
      WALL_THICKNESS,
      WALL_THICKNESS,
      WORLD_WIDTH - WALL_THICKNESS * 2,
      WORLD_HEIGHT - WALL_THICKNESS * 2
    );

    this.colliders = this.physics.add.staticGroup();
    this.drawHostelRoom();

    this.player = new Player(this, CHARACTERS.player.spawnX, CHARACTERS.player.spawnY);
    this.interactionManager = new InteractionManager(this);

    const lang = gameState.getLanguage();
    const teammateIds: TeammateId[] = ['gamer', 'loverboy', 'vibeManager'];
    for (const id of teammateIds) {
      const npc = new Teammate(this, id, lang);
      this.teammates.push(npc);
      this.physics.add.collider(this.player.sprite, npc.sprite);
      this.interactionManager.register({
        id,
        kind: 'npc',
        x: npc.sprite.x,
        y: npc.sprite.y,
        radius: 96
      });
    }

    // Register interactive room props
    this.interactionManager.register({
      id: 'laptop',
      kind: 'object',
      x: 630,
      y: 184,
      radius: 95
    });

    this.interactionManager.register({
      id: 'door',
      kind: 'object',
      x: 640,
      y: 786,
      radius: 90
    });

    this.interactionManager.register({
      id: 'bed',
      kind: 'object',
      x: 285,
      y: 660,
      radius: 95
    });

    this.physics.add.collider(this.player.sprite, this.colliders);

    // Ceiling fan spinning overhead (subtle transparency so sprites remain readable)
    this.ceilingFan = this.add
      .image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, 'prop_fan')
      .setDepth(40)
      .setAlpha(0.36)
      .setScale(1.1);

    // Camera follow & world bounds
    this.cameras.main.setBackgroundColor('#241b16');
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('Phaser keyboard input plugin is unavailable.');
    }
    this.escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.bindBusEvents();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    gameBus.emit('scene:hostel-ready', undefined);
  }

  private bindBusEvents(): void {
    this.unsubscribers.push(
      gameBus.on('dialogue:open', () => {
        this.dialogueOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('dialogue:close', () => {
        this.dialogueOpen = false;
        this.syncInputLock();
      }),
      gameBus.on('ui:open-settings', () => {
        this.settingsOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('ui:close-settings', () => {
        this.settingsOpen = false;
        this.syncInputLock();
      }),
      gameBus.on('language:changed', (lang) => {
        for (const npc of this.teammates) {
          npc.updateLanguage(lang);
        }
      }),
      gameBus.on('ui:return-title', () => {
        this.scene.start('TitleScene');
      })
    );
  }

  private syncInputLock(): void {
    const locked = this.dialogueOpen || this.settingsOpen;
    this.player.setMovementLocked(locked);
    this.interactionManager.setLocked(locked);
  }

  private cleanup(): void {
    for (const unsub of this.unsubscribers) {
      unsub();
    }
    this.unsubscribers = [];
    this.interactionManager.clear();
  }

  private addSolidRect(x: number, y: number, width: number, height: number): void {
    const zone = this.add.rectangle(x + width / 2, y + height / 2, width, height);
    zone.setVisible(false);
    this.physics.add.existing(zone, true);
    this.colliders.add(zone);
  }

  private drawHostelRoom(): void {
    const g = this.add.graphics();

    // Outer wall frame
    g.fillStyle(0x6d5243, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Inner hostel floor (warm terrazzo cream)
    g.fillStyle(0xf2e3c8, 1);
    g.fillRect(
      WALL_THICKNESS,
      WALL_THICKNESS,
      WORLD_WIDTH - WALL_THICKNESS * 2,
      WORLD_HEIGHT - WALL_THICKNESS * 2
    );

    // Floor tile lines
    g.lineStyle(1.2, 0xe1cfa9, 0.85);
    for (let x = WALL_THICKNESS; x < WORLD_WIDTH - WALL_THICKNESS; x += 64) {
      g.lineBetween(x, WALL_THICKNESS, x, WORLD_HEIGHT - WALL_THICKNESS);
    }
    for (let y = WALL_THICKNESS; y < WORLD_HEIGHT - WALL_THICKNESS; y += 64) {
      g.lineBetween(WALL_THICKNESS, y, WORLD_WIDTH - WALL_THICKNESS, y);
    }

    // Inner wall border outline
    g.lineStyle(5, INK, 1);
    g.strokeRect(
      WALL_THICKNESS,
      WALL_THICKNESS,
      WORLD_WIDTH - WALL_THICKNESS * 2,
      WORLD_HEIGHT - WALL_THICKNESS * 2
    );

    // Warm woven rug in center
    g.fillStyle(0xcf7254, 0.85);
    g.fillRoundedRect(460, 340, 360, 230, 18);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(460, 340, 360, 230, 18);
    g.lineStyle(3, 0xf6cf6f, 0.9);
    g.strokeRoundedRect(474, 354, 332, 202, 12);

    // Hostel grilled window (top-right wall) + warm sunset glow on floor
    g.fillStyle(0xffcb77, 0.24);
    g.fillTriangle(940, WALL_THICKNESS, 1140, WALL_THICKNESS, 1185, 250);
    g.fillTriangle(940, WALL_THICKNESS, 895, 250, 1185, 250);

    g.fillStyle(0xffd27d, 1);
    g.fillRoundedRect(940, 16, 200, 34, 6);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(940, 16, 200, 34, 6);
    g.lineStyle(2, INK, 0.8);
    for (let gx = 972; gx < 1140; gx += 32) {
      g.lineBetween(gx, 16, gx, 50);
    }

    // Tube light strip on top wall
    g.fillStyle(0xfffdf5, 1);
    g.fillRoundedRect(540, 22, 180, 12, 6);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(540, 22, 180, 12, 6);

    // Noticeboard / deadline poster on top-left wall
    g.fillStyle(0xe8c391, 1);
    g.fillRoundedRect(320, 16, 110, 34, 4);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(320, 16, 110, 34, 4);
    g.fillStyle(0xd95d4c, 1);
    g.fillRect(334, 24, 34, 18);
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(376, 23, 42, 20);

    // Bed 1 (top-left)
    this.drawBed(g, 82, 82, 196, 152, 0x4b7f8c, 0xf6cf6f);
    this.addSolidRect(82, 82, 196, 152);

    // Bed 2 (bottom-left)
    this.drawBed(g, 82, 590, 196, 152, 0x6b8e5a, 0xffe4b5);
    this.addSolidRect(82, 590, 196, 152);

    // Study desk with laptop, books, water bottle & chai mug (top-center)
    g.fillStyle(0xb67b4b, 1);
    g.fillRoundedRect(475, 76, 310, 96, 10);
    g.lineStyle(3.5, INK, 1);
    g.strokeRoundedRect(475, 76, 310, 96, 10);

    // Laptop
    g.fillStyle(0x3a4450, 1);
    g.fillRoundedRect(588, 92, 84, 54, 6);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(588, 92, 84, 54, 6);
    g.fillStyle(0x88e0ef, 1);
    g.fillRoundedRect(596, 98, 68, 34, 3);

    // Notebook & stack of papers
    g.fillStyle(0xfff8eb, 1);
    g.fillRoundedRect(496, 94, 58, 44, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(496, 94, 58, 44, 4);
    g.lineStyle(1.5, 0x7a6a5e, 1);
    g.lineBetween(505, 106, 544, 106);
    g.lineBetween(505, 116, 544, 116);
    g.lineBetween(505, 126, 536, 126);

    // Steel water bottle + chai mug
    g.fillStyle(0xc9d6df, 1);
    g.fillCircle(720, 108, 12);
    g.lineStyle(2, INK, 1);
    g.strokeCircle(720, 108, 12);
    g.fillStyle(0xd98c2b, 1);
    g.fillCircle(752, 134, 10);
    g.strokeCircle(752, 134, 10);

    // Desk chair tucked slightly in front (visual only, desk collider covers main area)
    g.fillStyle(0x4b5b6b, 1);
    g.fillCircle(630, 188, 22);
    g.lineStyle(2.5, INK, 1);
    g.strokeCircle(630, 188, 22);

    this.addSolidRect(475, 76, 310, 100);

    // Hostel cupboard / steel almirah (right wall)
    g.fillStyle(0x7d8f9b, 1);
    g.fillRoundedRect(1124, 430, 82, 195, 8);
    g.lineStyle(3.5, INK, 1);
    g.strokeRoundedRect(1124, 430, 82, 195, 8);
    g.lineStyle(2, INK, 0.7);
    g.lineBetween(1124, 528, 1206, 528);
    this.addSolidRect(1124, 430, 82, 195);

    // Laundry basket + backpack clutter (bottom-right corner)
    g.fillStyle(0xd99b66, 1);
    g.fillCircle(1145, 725, 32);
    g.lineStyle(3, INK, 1);
    g.strokeCircle(1145, 725, 32);
    g.fillStyle(0xe85d5d, 1);
    g.fillCircle(1138, 718, 12);
    g.fillStyle(0x4b7f8c, 1);
    g.fillCircle(1154, 730, 11);
    this.addSolidRect(1112, 692, 66, 66);

    // Hostel corridor door (bottom-center)
    g.fillStyle(0x9a6239, 1);
    g.fillRoundedRect(575, WORLD_HEIGHT - WALL_THICKNESS, 130, 40, 6);
    g.lineStyle(3.5, INK, 1);
    g.strokeRoundedRect(575, WORLD_HEIGHT - WALL_THICKNESS, 130, 40, 6);
    g.fillStyle(0xf6cf6f, 1);
    g.fillCircle(686, WORLD_HEIGHT - WALL_THICKNESS + 20, 6);

    // Doormat inside door
    g.fillStyle(0x8c5638, 0.9);
    g.fillRoundedRect(590, WORLD_HEIGHT - WALL_THICKNESS - 34, 100, 26, 6);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(590, WORLD_HEIGHT - WALL_THICKNESS - 34, 100, 26, 6);

    // Subtle placeholder watermark in corner of floor
    this.add
      .text(WORLD_WIDTH - WALL_THICKNESS - 14, WALL_THICKNESS + 12, 'ROOM 204 · PLACEHOLDER MAP', {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '11px',
        color: '#8a735c'
      })
      .setOrigin(1, 0)
      .setDepth(5);
  }

  private drawBed(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    blanketHex: number,
    pillowHex: number
  ): void {
    // Bed frame
    g.fillStyle(0x8a5a3b, 1);
    g.fillRoundedRect(x, y, w, h, 10);
    g.lineStyle(3.5, INK, 1);
    g.strokeRoundedRect(x, y, w, h, 10);

    // Mattress
    g.fillStyle(0xfff6e5, 1);
    g.fillRoundedRect(x + 8, y + 8, w - 16, h - 16, 7);

    // Blanket
    g.fillStyle(blanketHex, 1);
    g.fillRoundedRect(x + 62, y + 10, w - 72, h - 20, 8);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(x + 62, y + 10, w - 72, h - 20, 8);

    // Pillow
    g.fillStyle(pillowHex, 1);
    g.fillRoundedRect(x + 14, y + 26, 38, h - 52, 10);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(x + 14, y + 26, 38, h - 52, 10);
  }

  public update(time: number, delta: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      if (!this.dialogueOpen && !this.settingsOpen) {
        gameBus.emit('ui:open-settings', undefined);
      }
    }

    this.player.update(delta);
    for (const npc of this.teammates) {
      npc.update(time);
    }
    this.interactionManager.update(this.player.sprite.x, this.player.sprite.y, time);
    this.ceilingFan.rotation += delta * 0.0022;
  }
}
