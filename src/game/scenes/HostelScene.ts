import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import { Player } from '../entities/Player';
import { Teammate, type TeammateId } from '../entities/Teammate';
import { gameBus } from '../events/GameBus';
import { InteractionManager } from '../interactions/InteractionManager';
import { gameState } from '../systems/GameState';
import { focusGameCanvas } from '../utils/focusCanvas';

const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 740;
const WALL_LEFT = 56;
const WALL_RIGHT = 56;
const WALL_TOP = 104;
const WALL_BOTTOM = 46;
const INK = 0x2d221c;

export class HostelScene extends Phaser.Scene {
  private player!: Player;
  private teammates: Teammate[] = [];
  private interactionManager!: InteractionManager;
  private colliders!: Phaser.Physics.Arcade.StaticGroup;
  private fanShadow!: Phaser.GameObjects.Image;
  private interactBeacons: Phaser.GameObjects.Container[] = [];
  private unsubscribers: Array<() => void> = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private dialogueOpen = false;
  private settingsOpen = false;
  private escKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'HostelScene' });
  }

  public create(): void {
    this.teammates = [];
    this.interactBeacons = [];
    this.dialogueOpen = false;
    this.settingsOpen = false;

    this.physics.world.setBounds(
      WALL_LEFT + 6,
      WALL_TOP + 6,
      WORLD_WIDTH - WALL_LEFT - WALL_RIGHT - 12,
      WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM - 12
    );

    this.colliders = this.physics.add.staticGroup();

    this.drawFloorAndWalls();
    this.drawFloorClutter();
    this.placeYSortedFurniture();

    // Subtle spinning ceiling fan shadow on the floor (depth 3 — never overlaps characters!)
    this.fanShadow = this.add
      .image(WORLD_WIDTH * 0.5, 418, 'prop_fan_shadow')
      .setDepth(3)
      .setAlpha(0.065)
      .setScale(1.18);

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
        ringX: npc.sprite.x,
        ringY: npc.sprite.y - 2,
        radius: 96
      });
    }

    // Register interactive objects with clear, tasteful floor/object affordances
    this.interactionManager.register({
      id: 'laptop',
      kind: 'object',
      x: 630,
      y: 214,
      ringX: 630,
      ringY: 204,
      radius: 92
    });
    this.addInteractBeacon(630, 122, '💻');

    this.interactionManager.register({
      id: 'bed',
      kind: 'object',
      x: 248,
      y: 568,
      ringX: 292,
      ringY: 572,
      radius: 96
    });
    this.addInteractBeacon(178, 504, '💤');

    this.interactionManager.register({
      id: 'door',
      kind: 'object',
      x: 640,
      y: 678,
      ringX: 640,
      ringY: 676,
      radius: 86
    });
    this.addInteractBeacon(640, 686, '🚪');

    this.physics.add.collider(this.player.sprite, this.colliders);

    // Frame the entire playable hostel room cleanly without clipping or dark edge strips
    this.cameras.main.setBackgroundColor('#5c4639');
    this.fitRoomToViewport(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.fitRoomToViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('Phaser keyboard input plugin is unavailable.');
    }
    keyboard.enabled = true;
    keyboard.resetKeys();
    this.escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.input.on('pointerdown', () => {
      if (!this.dialogueOpen && !this.settingsOpen) {
        focusGameCanvas();
      }
    });

    this.bindBusEvents();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    gameBus.emit('scene:hostel-ready', undefined);
    focusGameCanvas();
  }

  private fitRoomToViewport(viewWidth: number, viewHeight: number): void {
    const cam = this.cameras.main;
    const zoomX = viewWidth / WORLD_WIDTH;
    const zoomY = viewHeight / WORLD_HEIGHT;
    const zoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY), 0.55, 1.35);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
  }

  private addInteractBeacon(x: number, y: number, glyph: string): void {
    const container = this.add.container(x, y).setDepth(900);
    const bg = this.add.circle(0, 0, 13, 0xfff8eb, 0.94);
    bg.setStrokeStyle(2, INK, 1);
    const label = this.add
      .text(0, 0, glyph, {
        fontSize: '12px'
      })
      .setOrigin(0.5);
    container.add([bg, label]);
    container.setData('baseY', y);
    container.setData('phase', this.interactBeacons.length * 1.4);
    this.interactBeacons.push(container);
  }

  private bindBusEvents(): void {
    this.unsubscribers.push(
      gameBus.on('dialogue:open', () => {
        this.dialogueOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('dialogue:close', () => {
        this.dialogueOpen = false;
        for (const npc of this.teammates) {
          npc.refreshLabel();
        }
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
    if (!locked) {
      focusGameCanvas();
    }
  }

  private cleanup(): void {
    if (this.resizeHandler) {
      this.scale.off('resize', this.resizeHandler);
      this.resizeHandler = undefined;
    }
    for (const unsub of this.unsubscribers) {
      unsub();
    }
    this.unsubscribers = [];
    this.player.destroy();
    this.interactionManager.clear();
  }

  private addSolidRect(x: number, y: number, width: number, height: number): void {
    const zone = this.add.rectangle(x + width / 2, y + height / 2, width, height);
    zone.setVisible(false);
    this.physics.add.existing(zone, true);
    this.colliders.add(zone);
  }

  private drawFloorAndWalls(): void {
    const g = this.add.graphics().setDepth(0);

    // Outer architectural hostel wall border
    g.fillStyle(0x5c4639, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Back (top) interior hostel plaster wall (visible 3/4 wall elevation)
    g.fillStyle(0xe4cfb0, 1);
    g.fillRect(WALL_LEFT, 16, WORLD_WIDTH - WALL_LEFT - WALL_RIGHT, WALL_TOP - 16);
    // Subtle lower wainscoting band & wooden skirting
    g.fillStyle(0xd8bf9b, 1);
    g.fillRect(WALL_LEFT, WALL_TOP - 22, WORLD_WIDTH - WALL_LEFT - WALL_RIGHT, 16);
    g.fillStyle(0x8c5a3a, 1);
    g.fillRect(WALL_LEFT, WALL_TOP - 6, WORLD_WIDTH - WALL_LEFT - WALL_RIGHT, 6);

    // Warm Indian terrazzo hostel floor
    const floorW = WORLD_WIDTH - WALL_LEFT - WALL_RIGHT;
    const floorH = WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM;
    g.fillStyle(0xf2e3c8, 1);
    g.fillRect(WALL_LEFT, WALL_TOP, floorW, floorH);

    // Very subtle terrazzo tile seams (low-contrast, non-grid feel)
    g.lineStyle(1, 0xd4be98, 0.16);
    for (let x = WALL_LEFT + 96; x < WORLD_WIDTH - WALL_RIGHT; x += 96) {
      g.lineBetween(x, WALL_TOP, x, WORLD_HEIGHT - WALL_BOTTOM);
    }
    for (let y = WALL_TOP + 96; y < WORLD_HEIGHT - WALL_BOTTOM; y += 96) {
      g.lineBetween(WALL_LEFT, y, WORLD_WIDTH - WALL_RIGHT, y);
    }

    // Subtle organic terrazzo floor speckles (deterministic pseudo-random positions)
    const speckColors = [0xd9c3a0, 0xcab08a, 0xe8d8bc, 0xbfa37d];
    for (let i = 0; i < 140; i += 1) {
      const sx = WALL_LEFT + 18 + ((i * 197 + 43) % (floorW - 36));
      const sy = WALL_TOP + 18 + ((i * 131 + 29) % (floorH - 36));
      const sr = (i % 3) + 1.1;
      g.fillStyle(speckColors[i % speckColors.length], 0.32);
      g.fillCircle(sx, sy, sr);
    }

    // Soft ambient occlusion shadow along interior wall edges
    g.fillStyle(0x2d221c, 0.08);
    g.fillRect(WALL_LEFT, WALL_TOP, floorW, 14);
    g.fillRect(WALL_LEFT, WALL_TOP, 12, floorH);
    g.fillRect(WORLD_WIDTH - WALL_RIGHT - 12, WALL_TOP, 12, floorH);

    // Inner room crisp architectural outline
    g.lineStyle(4, INK, 1);
    g.strokeRect(WALL_LEFT, 16, floorW, WORLD_HEIGHT - WALL_BOTTOM - 16);
    g.lineStyle(2.5, INK, 0.85);
    g.lineBetween(WALL_LEFT, WALL_TOP, WORLD_WIDTH - WALL_RIGHT, WALL_TOP);

    // ---- Back Wall Environmental Details ----
    // 1. Corkboard / Deadline Noticeboard (above Bed 1)
    g.fillStyle(0xc88d55, 1);
    g.fillRoundedRect(118, 28, 126, 54, 5);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(118, 28, 126, 54, 5);
    // Pinned timetable & red deadline note
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(128, 36, 42, 34);
    g.fillStyle(0xd95d4c, 1);
    g.fillRect(178, 36, 30, 22);
    g.fillStyle(0xf6cf6f, 1);
    g.fillRect(212, 42, 24, 24);
    g.fillRect(178, 62, 26, 14);

    // 2. Retro Campus Poster & Wall Hook with Hanging Towel (left of desk)
    g.fillStyle(0x3a6e7c, 1);
    g.fillRoundedRect(326, 26, 54, 62, 3);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(326, 26, 54, 62, 3);
    g.fillStyle(0xf6cf6f, 1);
    g.fillCircle(353, 52, 13);
    g.fillStyle(0xd95d4c, 1);
    g.fillRect(336, 70, 34, 8);

    // Wall switchboard & fan regulator (between poster & desk)
    g.fillStyle(0xfff8eb, 1);
    g.fillRoundedRect(410, 56, 36, 26, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(410, 56, 36, 26, 4);
    g.fillStyle(0x2d221c, 1);
    g.fillCircle(420, 69, 4); // fan regulator dial
    g.fillRect(429, 63, 4, 5);
    g.fillRect(436, 63, 4, 5);
    g.fillRect(429, 71, 11, 5); // socket

    // 3. Classic Hostel Tube Light Fixture (above desk)
    g.fillStyle(0xfffef7, 1);
    g.fillRoundedRect(535, 24, 190, 12, 6);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(535, 24, 190, 12, 6);
    g.fillStyle(0xfff4cc, 0.14);
    g.fillRoundedRect(505, 36, 250, 48, 12);

    // Sticky notes above desk
    g.fillStyle(0xf9d96c, 1);
    g.fillRect(584, 50, 22, 22);
    g.fillStyle(0x9be7d8, 1);
    g.fillRect(612, 54, 22, 20);
    g.fillStyle(0xffb4a2, 1);
    g.fillRect(640, 48, 22, 22);
    g.lineStyle(1.6, INK, 0.9);
    g.strokeRect(584, 50, 22, 22);
    g.strokeRect(612, 54, 22, 20);
    g.strokeRect(640, 48, 22, 22);

    // 4. Wall Hook with Hanging Hostel Towel (right of desk)
    g.fillStyle(0xcf7254, 1);
    g.fillRoundedRect(838, 42, 26, 44, 6);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(838, 42, 26, 44, 6);
    g.fillStyle(0xf4c95d, 1);
    g.fillRect(840, 74, 22, 6);

    // 5. Grilled Hostel Window (top-right) + Warm Golden-Hour Sunlight Spill
    g.fillStyle(0xffcf77, 0.17);
    g.fillTriangle(922, WALL_TOP, 1148, WALL_TOP, 1188, 295);
    g.fillTriangle(922, WALL_TOP, 875, 295, 1188, 295);

    // Window pane
    g.fillStyle(0xffd27d, 1);
    g.fillRoundedRect(928, 24, 214, 62, 6);
    g.fillStyle(0xffe9b0, 0.7);
    g.fillRect(934, 28, 202, 24);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(928, 24, 214, 62, 6);
    // Iron hostel window grilles
    g.lineStyle(2, INK, 0.78);
    for (let gx = 960; gx < 1142; gx += 30) {
      g.lineBetween(gx, 24, gx, 86);
    }
    g.lineBetween(928, 55, 1142, 55);
    // Pulled-back side curtains
    g.fillStyle(0x4b7f8c, 1);
    g.fillRoundedRect(922, 22, 22, 68, 5);
    g.fillRoundedRect(1126, 22, 22, 68, 5);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(922, 22, 22, 68, 5);
    g.strokeRoundedRect(1126, 22, 22, 68, 5);

    // ---- Center Woven Indian Dhurrie / Rug (depth 1) ----
    const rug = this.add.graphics().setDepth(1);
    const rx = 448;
    const ry = 316;
    const rw = 384;
    const rh = 204;
    // Soft rug shadow
    rug.fillStyle(0x2d221c, 0.12);
    rug.fillRoundedRect(rx + 4, ry + 5, rw, rh, 14);
    // Rug base
    rug.fillStyle(0xcf7254, 0.92);
    rug.fillRoundedRect(rx, ry, rw, rh, 12);
    // Woven stripes
    rug.fillStyle(0xe8a849, 0.85);
    rug.fillRect(rx + 18, ry + 18, rw - 36, 12);
    rug.fillRect(rx + 18, ry + rh - 30, rw - 36, 12);
    rug.fillStyle(0x4b7f8c, 0.75);
    rug.fillRect(rx + 30, ry + 38, rw - 60, 8);
    rug.fillRect(rx + 30, ry + rh - 46, rw - 60, 8);
    // Rug fringe tassels on left & right edges
    rug.lineStyle(2.2, 0xfff5e0, 0.95);
    for (let fy = ry + 14; fy <= ry + rh - 14; fy += 14) {
      rug.lineBetween(rx - 9, fy, rx, fy);
      rug.lineBetween(rx + rw, fy, rx + rw + 9, fy);
    }
    rug.lineStyle(2.8, INK, 0.9);
    rug.strokeRoundedRect(rx, ry, rw, rh, 12);

    // ---- Corridor Door & Doormat (Bottom-Center) ----
    g.fillStyle(0x9a6239, 1);
    g.fillRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
    g.fillStyle(0xf6cf6f, 1);
    g.fillCircle(688, WORLD_HEIGHT - WALL_BOTTOM + 19, 5.5);

    // Woven doormat inside door
    g.fillStyle(0x8e5938, 0.94);
    g.fillRoundedRect(588, WORLD_HEIGHT - WALL_BOTTOM - 32, 104, 26, 6);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(588, WORLD_HEIGHT - WALL_BOTTOM - 32, 104, 26, 6);
    g.lineStyle(1.5, 0xf2d2a9, 0.65);
    g.strokeRoundedRect(594, WORLD_HEIGHT - WALL_BOTTOM - 27, 92, 16, 4);
  }

  private drawFloorClutter(): void {
    const g = this.add.graphics().setDepth(5);

    // 1. Extension board (spike buster) + cable snaking from wall switchboard to desk
    g.lineStyle(2.4, INK, 0.9);
    g.beginPath();
    g.moveTo(432, 82);
    g.lineTo(432, 138);
    g.lineTo(448, 152);
    g.strokePath();
    g.fillStyle(0xfff8eb, 1);
    g.fillRoundedRect(420, 148, 44, 16, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(420, 148, 44, 16, 4);
    g.fillStyle(0xd95d4c, 1);
    g.fillCircle(428, 156, 2.8); // red power LED

    // 2. Pair of blue chappals / sliders near Bed 1
    this.drawShoePair(g, 304, 232, 0x3f8ca3, 0xfff8eb);

    // 3. Pair of casual sneakers near Bed 2
    this.drawShoePair(g, 308, 530, 0xd95d54, 0xfff8eb);

    // 4. Pair of hostel shoes tucked left of corridor door
    this.drawShoePair(g, 514, 654, 0x45505e, 0xe8d5b5);

    // 5. Snack packets & open notebook near bottom-left corner of rug
    g.fillStyle(0xe87a38, 1);
    g.fillRoundedRect(466, 488, 28, 20, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(466, 488, 28, 20, 4);
    g.fillStyle(0xffe680, 1);
    g.fillRect(472, 494, 16, 7);

    g.fillStyle(0x3a82b8, 1);
    g.fillRoundedRect(498, 496, 26, 18, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(498, 496, 26, 18, 4);
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(504, 502, 14, 6);

    // 6. Crumpled paper balls near dustbin
    g.fillStyle(0xfff8eb, 1);
    g.fillCircle(846, 198, 6);
    g.fillCircle(860, 184, 4.5);
    g.lineStyle(1.6, INK, 0.9);
    g.strokeCircle(846, 198, 6);
    g.strokeCircle(860, 184, 4.5);

    // 7. Stray folded tee & sock near laundry basket
    g.fillStyle(0x7c52b8, 1);
    g.fillRoundedRect(1058, 616, 28, 20, 7);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(1058, 616, 28, 20, 7);
    g.fillStyle(0xf6cf6f, 1);
    g.fillRoundedRect(1086, 646, 16, 9, 4);
    g.strokeRoundedRect(1086, 646, 16, 9, 4);

    // 8. Scattered loose textbook & pen near Loverboy's corner
    g.fillStyle(0x4c7c8c, 1);
    g.fillRoundedRect(1054, 152, 34, 24, 3);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(1054, 152, 34, 24, 3);
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(1060, 158, 22, 5);
  }

  private drawShoePair(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    mainHex: number,
    trimHex: number
  ): void {
    // Left shoe
    g.fillStyle(mainHex, 1);
    g.fillRoundedRect(x, y, 22, 11, 5);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(x, y, 22, 11, 5);
    g.fillStyle(trimHex, 1);
    g.fillRect(x + 12, y + 3, 6, 5);

    // Right shoe slightly offset
    g.fillStyle(mainHex, 1);
    g.fillRoundedRect(x + 4, y + 15, 22, 11, 5);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(x + 4, y + 15, 22, 11, 5);
    g.fillStyle(trimHex, 1);
    g.fillRect(x + 16, y + 18, 6, 5);
  }

  private placeYSortedFurniture(): void {
    // Bed 1 (top-left) — Y-sorted by bottom footprint edge
    this.add
      .image(182, 186, 'prop_bed_1')
      .setOrigin(0.5, 0.5)
      .setDepth(100 + 244);
    this.addSolidRect(78, 146, 206, 108);

    // Bed 2 (bottom-left, interactable)
    this.add
      .image(182, 574, 'prop_bed_2')
      .setOrigin(0.5, 0.5)
      .setDepth(100 + 632);
    this.addSolidRect(78, 532, 206, 110);

    // Study Desk + Laptop + Chair (top-center, interactable)
    this.add
      .image(630, 144, 'prop_desk')
      .setOrigin(0.5, 0.5)
      .setDepth(100 + 186);
    this.addSolidRect(472, 118, 316, 74);

    // Mesh Dustbin beside desk
    this.add
      .image(816, 168, 'prop_dustbin')
      .setOrigin(0.5, 0.5)
      .setDepth(100 + 186);
    this.addSolidRect(800, 154, 32, 30);

    // Steel Hostel Cupboard / Almirah (right wall)
    this.add
      .image(1166, 404, 'prop_cupboard')
      .setOrigin(0.5, 0.5)
      .setDepth(100 + 492);
    // Footprint collider on lower section so player can walk cleanly behind upper edge
    this.addSolidRect(1122, 386, 86, 114);

    // Overflowing Laundry Basket (bottom-right)
    this.add
      .image(1148, 616, 'prop_laundry')
      .setOrigin(0.5, 0.5)
      .setDepth(100 + 642);
    this.addSolidRect(1118, 594, 60, 54);

    // Backpacks (props with depth sorting)
    this.add
      .image(312, 152, 'prop_bag_1')
      .setOrigin(0.5, 0.7)
      .setDepth(100 + 166);
    this.addSolidRect(294, 142, 34, 28);

    this.add
      .image(1090, 488, 'prop_bag_2')
      .setOrigin(0.5, 0.7)
      .setDepth(100 + 502);
    this.addSolidRect(1072, 478, 34, 28);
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

    // Gentle floor shadow rotation from ceiling fan
    this.fanShadow.rotation += delta * 0.002;

    // Subtle floating bob on object interact beacons
    for (const beacon of this.interactBeacons) {
      const baseY = beacon.getData('baseY') as number;
      const phase = beacon.getData('phase') as number;
      beacon.setY(baseY + Math.sin(time * 0.004 + phase) * 2.5);
    }
  }
}
