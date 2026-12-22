import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import { audioManager } from '../audio/AudioManager';
import { Player, type PlayerInputDebugState } from '../entities/Player';
import { Teammate, type TeammateId } from '../entities/Teammate';
import { gameBus } from '../events/GameBus';
import { InteractionManager } from '../interactions/InteractionManager';
import { maybeTriggerDisaster, maybeTriggerFacultyBomb } from '../systems/ChaosSystem';
import type { EndingId } from '../systems/EndingSystem';
import { gameState } from '../systems/GameState';
import { applyStatEffects } from '../systems/StatSystem';
import { advanceTime } from '../systems/TimeSystem';
import { focusGameCanvas } from '../utils/focusCanvas';
import { locationTransition } from '../../ui/LocationTransition';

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
  private fairyBulbs: Phaser.GameObjects.Arc[] = [];
  private unsubscribers: Array<() => void> = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private dialogueOpen = false;
  private activityOpen = false;
  private eventOpen = false;
  private settingsOpen = false;
  private phoneOpen = false;
  private disasterOpen = false;
  private facultyBombOpen = false;
  private escKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'HostelScene' });
  }

  public create(): void {
    gameState.getState().currentLocation = 'hostel';
    this.teammates = [];
    this.interactBeacons = [];
    this.fairyBulbs = [];
    this.dialogueOpen = false;
    this.activityOpen = false;
    this.eventOpen = false;
    this.settingsOpen = false;
    this.phoneOpen = false;
    this.disasterOpen = false;
    this.facultyBombOpen = false;

    this.physics.world.setBounds(
      WALL_LEFT + 6,
      WALL_TOP + 6,
      WORLD_WIDTH - WALL_LEFT - WALL_RIGHT - 12,
      WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM - 12
    );

    this.colliders = this.physics.add.staticGroup();

    this.drawFloorAndWalls();
    this.drawFairyLights();
    this.drawFloorClutter();
    this.placeYSortedFurniture();

    // Subtle warm sunset ambient light wash across the room (keeps colors rich & readable)
    this.add
      .rectangle(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, WORLD_WIDTH, WORLD_HEIGHT, 0xffa94d, 0.055)
      .setDepth(850);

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

    // Register interactive hostel objects with clear wayfinding signposts
    this.interactionManager.register({
      id: 'laptop',
      kind: 'object',
      x: 630,
      y: 214,
      ringX: 630,
      ringY: 204,
      radius: 92
    });
    this.addInteractBeacon(630, 122, 'Laptop · Tasks ↓', 'Laptop · Tasks ↓');

    this.interactionManager.register({
      id: 'bed',
      kind: 'object',
      x: 248,
      y: 568,
      ringX: 292,
      ringY: 572,
      radius: 96
    });
    this.addInteractBeacon(178, 504, 'Bed · Aaram ↓', 'Bed · Sleep ↓');

    this.interactionManager.register({
      id: 'phone',
      kind: 'object',
      x: 758,
      y: 576,
      ringX: 758,
      ringY: 582,
      radius: 86
    });
    this.addInteractBeacon(758, 536, 'Maggi & Snacks ↓', 'Food & Snacks ↓');

    this.interactionManager.register({
      id: 'door',
      kind: 'object',
      x: 640,
      y: 678,
      ringX: 640,
      ringY: 676,
      radius: 86
    });
    this.addInteractBeacon(640, 686, '↑ Door · Campus', '↑ Door · Campus');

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
      if (!this.isAnyOverlayOpen()) {
        focusGameCanvas();
      }
    });

    this.bindBusEvents();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    (
      window as Window & {
        __GROUP_PROJECT_DEBUG__?: {
          getPlayer: () => PlayerInputDebugState;
          triggerEnding: (id?: EndingId) => void;
          triggerDisaster: () => boolean;
          triggerFacultyBomb: () => boolean;
          setTimeRemaining: (mins: number) => void;
          advanceTime: (mins: number, label?: string) => void;
          getState: () => ReturnType<typeof gameState.getState>;
        };
      }
    ).__GROUP_PROJECT_DEBUG__ = {
      getPlayer: () => this.player.getDebugState(),
      triggerEnding: (id?: EndingId) => {
        this.scene.start('EndingScene', { forceEndingId: id });
      },
      triggerDisaster: () => Boolean(maybeTriggerDisaster(true)),
      triggerFacultyBomb: () => Boolean(maybeTriggerFacultyBomb(true)),
      setTimeRemaining: (mins: number) => {
        gameState.getState().timeRemaining = mins;
        gameBus.emit('state:changed', undefined);
      },
      advanceTime: (mins: number, label?: string) => {
        advanceTime(mins, label);
      },
      getState: () => gameState.getState()
    };

    gameBus.emit('scene:hostel-ready', undefined);
    audioManager.playTrack('hostel');
    focusGameCanvas();
  }

  private isAnyOverlayOpen(): boolean {
    return (
      this.dialogueOpen ||
      this.activityOpen ||
      this.eventOpen ||
      this.settingsOpen ||
      this.phoneOpen ||
      this.disasterOpen ||
      this.facultyBombOpen
    );
  }

  private fitRoomToViewport(viewWidth: number, viewHeight: number): void {
    const cam = this.cameras.main;
    const zoomX = viewWidth / WORLD_WIDTH;
    const zoomY = viewHeight / WORLD_HEIGHT;
    const zoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY), 0.55, 1.35);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
  }

  private addInteractBeacon(x: number, y: number, labelHinglish: string, labelEn: string): void {
    const container = this.add.container(x, y).setDepth(900);
    const lang = gameState.getLanguage();
    const text = this.add
      .text(0, 0, lang === 'hinglish' ? labelHinglish : labelEn, {
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: '#2d221c',
        backgroundColor: '#fff6e3',
        padding: { x: 6, y: 2 }
      })
      .setOrigin(0.5);
    container.add(text);
    container.setData('baseY', y);
    container.setData('phase', this.interactBeacons.length * 1.4);
    container.setData('labelText', text);
    container.setData('labelHinglish', labelHinglish);
    container.setData('labelEn', labelEn);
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
      gameBus.on('dialogue:react', ({ teammateId, playerAnim, npcAnim }) => {
        this.player.playReaction(playerAnim);
        const npc = this.teammates.find((t) => t.id === teammateId);
        npc?.playReaction(npcAnim);
      }),
      gameBus.on('activity:open', () => {
        this.activityOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('activity:close', () => {
        this.activityOpen = false;
        this.syncInputLock();
      }),
      gameBus.on('event:open', () => {
        this.eventOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('event:close', () => {
        this.eventOpen = false;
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
      gameBus.on('phone:open', () => {
        this.phoneOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('phone:close', () => {
        this.phoneOpen = false;
        this.syncInputLock();
      }),
      gameBus.on('disaster:open', () => {
        this.disasterOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('disaster:close', () => {
        this.disasterOpen = false;
        this.syncInputLock();
      }),
      gameBus.on('faculty-bomb:open', () => {
        this.facultyBombOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('faculty-bomb:close', () => {
        this.facultyBombOpen = false;
        this.syncInputLock();
      }),
      gameBus.on('language:changed', (lang) => {
        for (const npc of this.teammates) {
          npc.updateLanguage(lang);
        }
        for (const beacon of this.interactBeacons) {
          const txt = beacon.getData('labelText') as Phaser.GameObjects.Text | undefined;
          const lh = beacon.getData('labelHinglish') as string | undefined;
          const le = beacon.getData('labelEn') as string | undefined;
          if (txt && lh && le) txt.setText(lang === 'hinglish' ? lh : le);
        }
      }),
      gameBus.on('camera:impact', (level) => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        if (!reduced && this.cameras?.main) {
          this.cameras.main.shake(level === 'major' ? 210 : 120, level === 'major' ? 0.004 : 0.002);
        }
      }),
      gameBus.on('deadline:panic', () => {
        this.disasterOpen = true;
        this.syncInputLock();
      }),
      gameBus.on('location:travel', (dest) => {
        if (dest === 'mess') {
          locationTransition.transitionTo(this, 'MessScene', 'mess', () => {
            applyStatEffects({ energy: -3 });
            advanceTime(10, 'Walk to Mess');
          });
        } else if (dest === 'chai') {
          locationTransition.transitionTo(this, 'ChaiScene', 'chai', () => {
            applyStatEffects({ energy: -3 });
            advanceTime(10, 'Walk to Chai Tapri');
          });
        } else if (dest === 'terrace') {
          locationTransition.transitionTo(this, 'TerraceScene', 'terrace', () => {
            applyStatEffects({ energy: -2 });
            advanceTime(5, 'Walk to Terrace');
          });
        }
      }),
      gameBus.on('run:ended', () => {
        this.scene.start('EndingScene');
      }),
      gameBus.on('ui:return-title', () => {
        this.scene.start('TitleScene');
      })
    );
  }

  private syncInputLock(): void {
    const locked = this.isAnyOverlayOpen();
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
    delete (
      window as Window & {
        __GROUP_PROJECT_DEBUG__?: unknown;
      }
    ).__GROUP_PROJECT_DEBUG__;
    this.player.destroy();
    this.interactionManager.clear();
  }

  private addSolidRect(x: number, y: number, width: number, height: number): void {
    const zone = this.add.rectangle(x + width / 2, y + height / 2, width, height);
    zone.setVisible(false);
    this.physics.add.existing(zone, true);
    this.colliders.add(zone);
  }

  private drawFairyLights(): void {
    const wire = this.add.graphics().setDepth(9);
    wire.lineStyle(1.8, 0x3a2c24, 0.8);

    // Three gentle draped swags of warm hostel fairy lights along the top wall
    const spans: Array<[number, number]> = [
      [70, 480],
      [480, 910],
      [910, 1210]
    ];
    for (const [x1, x2] of spans) {
      const steps = 6;
      const midX = (x1 + x2) / 2;
      wire.beginPath();
      for (let i = 0; i <= 20; i += 1) {
        const t = i / 20;
        const px = x1 + (x2 - x1) * t;
        const sag = Math.sin(t * Math.PI) * 16;
        const py = 20 + sag;
        if (i === 0) wire.moveTo(px, py);
        else wire.lineTo(px, py);
      }
      wire.strokePath();

      for (let b = 1; b < steps; b += 1) {
        const t = b / steps;
        const bx = x1 + (x2 - x1) * t;
        const by = 21 + Math.sin(t * Math.PI) * 16;
        const warmTint = (b + Math.round(midX)) % 2 === 0 ? 0xffd166 : 0xffa654;
        const halo = this.add.circle(bx, by, 10, warmTint, 0.24).setDepth(9);
        const bulb = this.add.circle(bx, by, 3.2, 0xfff5cc, 0.98).setDepth(10);
        bulb.setData('halo', halo);
        bulb.setData('phase', bx * 0.02);
        this.fairyBulbs.push(bulb);
      }
    }
  }

  private drawFloorAndWalls(): void {
    const g = this.add.graphics().setDepth(0);

    // Outer architectural hostel wall border
    g.fillStyle(0x5c4639, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Back (top) interior hostel plaster wall (warm evening cream-ochre)
    g.fillStyle(0xe5cfa9, 1);
    g.fillRect(WALL_LEFT, 16, WORLD_WIDTH - WALL_LEFT - WALL_RIGHT, WALL_TOP - 16);
    g.fillStyle(0xd8bc94, 1);
    g.fillRect(WALL_LEFT, WALL_TOP - 22, WORLD_WIDTH - WALL_LEFT - WALL_RIGHT, 16);
    g.fillStyle(0x8c5a3a, 1);
    g.fillRect(WALL_LEFT, WALL_TOP - 6, WORLD_WIDTH - WALL_LEFT - WALL_RIGHT, 6);

    // Warm Indian terrazzo hostel floor
    const floorW = WORLD_WIDTH - WALL_LEFT - WALL_RIGHT;
    const floorH = WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM;
    g.fillStyle(0xf0dfc0, 1);
    g.fillRect(WALL_LEFT, WALL_TOP, floorW, floorH);

    // Faint terrazzo tile seams
    g.lineStyle(1, 0xd4be98, 0.14);
    for (let x = WALL_LEFT + 96; x < WORLD_WIDTH - WALL_RIGHT; x += 96) {
      g.lineBetween(x, WALL_TOP, x, WORLD_HEIGHT - WALL_BOTTOM);
    }
    for (let y = WALL_TOP + 96; y < WORLD_HEIGHT - WALL_BOTTOM; y += 96) {
      g.lineBetween(WALL_LEFT, y, WORLD_WIDTH - WALL_RIGHT, y);
    }

    // Organic terrazzo floor speckles
    const speckColors = [0xd9c3a0, 0xcab08a, 0xe8d8bc, 0xbfa37d];
    for (let i = 0; i < 150; i += 1) {
      const sx = WALL_LEFT + 18 + ((i * 197 + 43) % (floorW - 36));
      const sy = WALL_TOP + 18 + ((i * 131 + 29) % (floorH - 36));
      const sr = (i % 3) + 1.1;
      g.fillStyle(speckColors[i % speckColors.length], 0.3);
      g.fillCircle(sx, sy, sr);
    }

    // Soft ambient occlusion shadow along interior wall edges
    g.fillStyle(0x2d221c, 0.09);
    g.fillRect(WALL_LEFT, WALL_TOP, floorW, 14);
    g.fillRect(WALL_LEFT, WALL_TOP, 12, floorH);
    g.fillRect(WORLD_WIDTH - WALL_RIGHT - 12, WALL_TOP, 12, floorH);

    // Inner room crisp architectural outline
    g.lineStyle(4, INK, 1);
    g.strokeRect(WALL_LEFT, 16, floorW, WORLD_HEIGHT - WALL_BOTTOM - 16);
    g.lineStyle(2.5, INK, 0.85);
    g.lineBetween(WALL_LEFT, WALL_TOP, WORLD_WIDTH - WALL_RIGHT, WALL_TOP);

    // ---- Back Wall Boys' Hostel Personality Details ----
    // 1. Corkboard / Deadline Noticeboard + Polaroid Photos (above Bed 1)
    g.fillStyle(0xc88d55, 1);
    g.fillRoundedRect(102, 30, 124, 54, 5);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(102, 30, 124, 54, 5);
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(112, 38, 40, 34);
    g.fillStyle(0xd95d4c, 1);
    g.fillRect(160, 38, 30, 22);
    g.fillStyle(0xf6cf6f, 1);
    g.fillRect(194, 44, 24, 24);
    g.fillRect(160, 64, 26, 14);

    // Taped Polaroid friend photos between corkboard & poster
    const polaroids: Array<[number, number, number]> = [
      [242, 36, 0x4b7f8c],
      [272, 42, 0xd97843],
      [256, 62, 0x7c52b8]
    ];
    for (const [px, py, picHex] of polaroids) {
      g.fillStyle(0xfff8eb, 1);
      g.fillRect(px, py, 22, 24);
      g.lineStyle(1.6, INK, 0.9);
      g.strokeRect(px, py, 22, 24);
      g.fillStyle(picHex, 1);
      g.fillRect(px + 3, py + 3, 16, 14);
    }

    // 2. Retro Band / Cinema Poster + Wall Clock
    g.fillStyle(0x2d4b5a, 1);
    g.fillRoundedRect(322, 28, 56, 62, 3);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(322, 28, 56, 62, 3);
    g.fillStyle(0xff9f43, 1);
    g.fillCircle(350, 52, 14);
    g.fillStyle(0xd95d4c, 1);
    g.fillRect(332, 71, 36, 9);

    // Wall switchboard & fan regulator
    g.fillStyle(0xfff8eb, 1);
    g.fillRoundedRect(408, 56, 36, 26, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(408, 56, 36, 26, 4);
    g.fillStyle(0x2d221c, 1);
    g.fillCircle(418, 69, 4);
    g.fillRect(427, 63, 4, 5);
    g.fillRect(434, 63, 4, 5);
    g.fillRect(427, 71, 11, 5);

    // 3. Tube Light + Sticky Notes + Small Round Hostel Clock above desk
    g.fillStyle(0xfffef7, 1);
    g.fillRoundedRect(535, 28, 190, 11, 5);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(535, 28, 190, 11, 5);
    g.fillStyle(0xfff4cc, 0.14);
    g.fillRoundedRect(505, 40, 250, 46, 12);

    g.fillStyle(0xf9d96c, 1);
    g.fillRect(584, 52, 22, 22);
    g.fillStyle(0x9be7d8, 1);
    g.fillRect(612, 56, 22, 20);
    g.fillStyle(0xffb4a2, 1);
    g.fillRect(640, 50, 22, 22);
    g.lineStyle(1.6, INK, 0.9);
    g.strokeRect(584, 52, 22, 22);
    g.strokeRect(612, 56, 22, 20);
    g.strokeRect(640, 50, 22, 22);

    // Round wall clock (right of desk)
    g.fillStyle(0xfff8eb, 1);
    g.fillCircle(796, 52, 16);
    g.lineStyle(2.4, INK, 1);
    g.strokeCircle(796, 52, 16);
    g.lineBetween(796, 52, 796, 43);
    g.lineBetween(796, 52, 804, 55);

    // 4. Wall Hooks with Hanging Towel & Baseball Cap
    g.fillStyle(0xcf7254, 1);
    g.fillRoundedRect(838, 44, 26, 42, 6);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(838, 44, 26, 42, 6);
    g.fillStyle(0xf4c95d, 1);
    g.fillRect(840, 74, 22, 6);

    // Hanging cap
    g.fillStyle(0x3a6e7c, 1);
    g.fillCircle(884, 54, 11);
    g.fillRoundedRect(876, 58, 22, 7, 3);
    g.lineStyle(2, INK, 1);
    g.strokeCircle(884, 54, 11);

    // 5. Grilled Hostel Window (top-right) + Rich Sunset Glow Beam
    // Layered warm golden-peach sunlight spilling into the room
    g.fillStyle(0xff9f43, 0.14);
    g.fillTriangle(922, WALL_TOP, 1148, WALL_TOP, 1200, 345);
    g.fillTriangle(922, WALL_TOP, 855, 345, 1200, 345);
    g.fillStyle(0xffd27d, 0.14);
    g.fillTriangle(940, WALL_TOP, 1130, WALL_TOP, 1160, 260);
    g.fillTriangle(940, WALL_TOP, 895, 260, 1160, 260);

    // Sunset sky bands inside window
    g.fillStyle(0xff8a5b, 1);
    g.fillRoundedRect(928, 26, 214, 62, 6);
    g.fillStyle(0xffb86c, 1);
    g.fillRect(932, 46, 206, 22);
    g.fillStyle(0xffe599, 1);
    g.fillRect(932, 66, 206, 18);
    // Distant sunset sun disc
    g.fillStyle(0xfff4cc, 0.9);
    g.fillCircle(1035, 68, 13);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(928, 26, 214, 62, 6);

    // Iron hostel window grilles
    g.lineStyle(2, INK, 0.78);
    for (let gx = 960; gx < 1142; gx += 30) {
      g.lineBetween(gx, 26, gx, 88);
    }
    g.lineBetween(928, 57, 1142, 57);

    // Pulled-back side curtains
    g.fillStyle(0x4b7f8c, 1);
    g.fillRoundedRect(922, 24, 22, 68, 5);
    g.fillRoundedRect(1126, 24, 22, 68, 5);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(922, 24, 22, 68, 5);
    g.strokeRoundedRect(1126, 24, 22, 68, 5);

    // ---- Center Woven Indian Dhurrie / Rug (depth 1) ----
    const rug = this.add.graphics().setDepth(1);
    const rx = 448;
    const ry = 316;
    const rw = 384;
    const rh = 204;
    rug.fillStyle(0x2d221c, 0.13);
    rug.fillRoundedRect(rx + 4, ry + 5, rw, rh, 14);
    rug.fillStyle(0xcf7254, 0.92);
    rug.fillRoundedRect(rx, ry, rw, rh, 12);
    rug.fillStyle(0xe8a849, 0.85);
    rug.fillRect(rx + 18, ry + 18, rw - 36, 12);
    rug.fillRect(rx + 18, ry + rh - 30, rw - 36, 12);
    rug.fillStyle(0x4b7f8c, 0.75);
    rug.fillRect(rx + 30, ry + 38, rw - 60, 8);
    rug.fillRect(rx + 30, ry + rh - 46, rw - 60, 8);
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

    g.fillStyle(0x8e5938, 0.94);
    g.fillRoundedRect(588, WORLD_HEIGHT - WALL_BOTTOM - 32, 104, 26, 6);
    g.lineStyle(2.2, INK, 1);
    g.strokeRoundedRect(588, WORLD_HEIGHT - WALL_BOTTOM - 32, 104, 26, 6);
    g.lineStyle(1.5, 0xf2d2a9, 0.65);
    g.strokeRoundedRect(594, WORLD_HEIGHT - WALL_BOTTOM - 27, 92, 16, 4);
  }

  private drawFloorClutter(): void {
    const g = this.add.graphics().setDepth(5);

    // 1. Extension board (spike buster) + cables from wall switchboard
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
    g.fillCircle(428, 156, 2.8);

    // 2. Shoes & chappals scattered naturally near beds & door
    this.drawShoePair(g, 304, 232, 0x3f8ca3, 0xfff8eb);
    this.drawShoePair(g, 308, 530, 0xd95d54, 0xfff8eb);
    this.drawShoePair(g, 514, 654, 0x45505e, 0xe8d5b5);

    // 3. Cozy floor cushions near the rug
    g.fillStyle(0x4b7f8c, 1);
    g.fillRoundedRect(410, 446, 36, 36, 10);
    g.lineStyle(2.4, INK, 1);
    g.strokeRoundedRect(410, 446, 36, 36, 10);
    g.fillStyle(0xf4c95d, 1);
    g.fillCircle(428, 464, 4);

    // 4. Classic yellow Maggi-style instant noodle packets & chips near rug / chill area
    this.drawNoodlePacket(g, 464, 488);
    this.drawNoodlePacket(g, 814, 598);

    g.fillStyle(0x3a82b8, 1);
    g.fillRoundedRect(498, 496, 26, 18, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(498, 496, 26, 18, 4);
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(504, 502, 14, 6);

    // 5. Crumpled paper balls near dustbin
    g.fillStyle(0xfff8eb, 1);
    g.fillCircle(846, 198, 6);
    g.fillCircle(860, 184, 4.5);
    g.lineStyle(1.6, INK, 0.9);
    g.strokeCircle(846, 198, 6);
    g.strokeCircle(860, 184, 4.5);

    // 6. Tossed hoodie, stray tee & sock near laundry basket / beanbag
    g.fillStyle(0x7c52b8, 1);
    g.fillRoundedRect(1042, 624, 30, 22, 8);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(1042, 624, 30, 22, 8);
    g.fillStyle(0xf6cf6f, 1);
    g.fillRoundedRect(1078, 650, 16, 9, 4);
    g.strokeRoundedRect(1078, 650, 16, 9, 4);

    // 7. Loose notebook & water bottle near Loverboy's sunlit corner
    g.fillStyle(0x4c7c8c, 1);
    g.fillRoundedRect(1054, 152, 34, 24, 3);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(1054, 152, 34, 24, 3);
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(1060, 158, 22, 5);
    g.fillStyle(0xa9e1f5, 1);
    g.fillCircle(1108, 168, 9);
    g.strokeCircle(1108, 168, 9);
  }

  private drawNoodlePacket(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    g.fillStyle(0xf6c93b, 1);
    g.fillRoundedRect(x, y, 28, 22, 4);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(x, y, 28, 22, 4);
    g.fillStyle(0xd9483b, 1);
    g.fillRoundedRect(x + 4, y + 5, 20, 10, 3);
    g.fillStyle(0xfff8eb, 1);
    g.fillRect(x + 8, y + 9, 12, 3);
  }

  private drawShoePair(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    mainHex: number,
    trimHex: number
  ): void {
    g.fillStyle(mainHex, 1);
    g.fillRoundedRect(x, y, 22, 11, 5);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(x, y, 22, 11, 5);
    g.fillStyle(trimHex, 1);
    g.fillRect(x + 12, y + 3, 6, 5);

    g.fillStyle(mainHex, 1);
    g.fillRoundedRect(x + 4, y + 15, 22, 11, 5);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(x + 4, y + 15, 22, 11, 5);
    g.fillStyle(trimHex, 1);
    g.fillRect(x + 16, y + 18, 6, 5);
  }

  private placeYSortedFurniture(): void {
    // Bed 1 (top-left)
    this.add.image(182, 186, 'prop_bed_1').setOrigin(0.5, 0.5).setDepth(100 + 244);
    this.addSolidRect(78, 146, 206, 108);

    // Gaming Setup Corner (left wall between Bed 1 & Bed 2, right next to Gamer!)
    this.add.image(112, 376, 'prop_gaming_setup').setOrigin(0.5, 0.5).setDepth(100 + 434);
    this.addSolidRect(72, 326, 80, 112);

    // Bed 2 (bottom-left, interactable)
    this.add.image(182, 574, 'prop_bed_2').setOrigin(0.5, 0.5).setDepth(100 + 632);
    this.addSolidRect(78, 532, 206, 110);

    // Study Desk + Laptop + Chair (top-center, interactable)
    this.add.image(630, 144, 'prop_desk').setOrigin(0.5, 0.5).setDepth(100 + 186);
    this.addSolidRect(472, 118, 316, 74);

    // Mesh Dustbin beside desk
    this.add.image(816, 168, 'prop_dustbin').setOrigin(0.5, 0.5).setDepth(100 + 186);
    this.addSolidRect(800, 154, 32, 30);

    // Chill Corner: Bluetooth Speaker & Phone Crate (interactable 'phone')
    this.add.image(758, 574, 'prop_speaker_crate').setOrigin(0.5, 0.5).setDepth(100 + 596);
    this.addSolidRect(728, 558, 58, 38);

    // Cozy Beanbag Chair (lower-right chill corner)
    this.add.image(964, 614, 'prop_beanbag').setOrigin(0.5, 0.5).setDepth(100 + 640);
    this.addSolidRect(928, 594, 68, 50);

    // Steel Hostel Cupboard / Almirah (right wall)
    this.add.image(1166, 404, 'prop_cupboard').setOrigin(0.5, 0.5).setDepth(100 + 492);
    this.addSolidRect(1122, 386, 86, 114);

    // Overflowing Laundry Basket (bottom-right)
    this.add.image(1148, 616, 'prop_laundry').setOrigin(0.5, 0.5).setDepth(100 + 642);
    this.addSolidRect(1118, 594, 60, 54);

    // Backpacks (Y-sorted)
    this.add.image(312, 152, 'prop_bag_1').setOrigin(0.5, 0.7).setDepth(100 + 166);
    this.addSolidRect(294, 142, 34, 28);

    this.add.image(1090, 488, 'prop_bag_2').setOrigin(0.5, 0.7).setDepth(100 + 502);
    this.addSolidRect(1072, 478, 34, 28);
  }

  public update(time: number, delta: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      if (!this.isAnyOverlayOpen()) {
        gameBus.emit('ui:open-settings', undefined);
      }
    }

    this.player.update(delta);
    for (const npc of this.teammates) {
      npc.update(time);
    }
    this.interactionManager.update(this.player.sprite.x, this.player.sprite.y, time);

    this.fanShadow.rotation += delta * 0.002;

    // Gentle twinkle on warm hostel fairy lights
    for (const bulb of this.fairyBulbs) {
      const halo = bulb.getData('halo') as Phaser.GameObjects.Arc | undefined;
      const phase = bulb.getData('phase') as number;
      const pulse = 0.18 + Math.sin(time * 0.0028 + phase) * 0.09;
      halo?.setAlpha(pulse);
    }

    // Subtle floating bob on object interact beacons
    for (const beacon of this.interactBeacons) {
      const baseY = beacon.getData('baseY') as number;
      const phase = beacon.getData('phase') as number;
      beacon.setY(baseY + Math.sin(time * 0.004 + phase) * 2.5);
    }
  }
}
