import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { Player, type PlayerInputDebugState } from '../entities/Player';
import { Teammate } from '../entities/Teammate';
import { gameBus } from '../events/GameBus';
import { InteractionManager } from '../interactions/InteractionManager';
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

export class MessScene extends Phaser.Scene {
  private player!: Player;
  private teammates: Teammate[] = [];
  private interactionManager!: InteractionManager;
  private colliders!: Phaser.Physics.Arcade.StaticGroup;
  private interactBeacons: Phaser.GameObjects.Container[] = [];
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
    super({ key: 'MessScene' });
  }

  public create(): void {
    gameState.getState().currentLocation = 'mess';
    this.teammates = [];
    this.interactBeacons = [];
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
    this.drawMessHall();
    this.placeFurniture();

    // Player enters from bottom hostel corridor door
    this.player = new Player(this, 640, 610);
    this.interactionManager = new InteractionManager(this);

    // Place Gamer & Vibe Manager hanging out at the mess
    const lang = gameState.getLanguage();
    const gamer = new Teammate(this, 'gamer', lang);
    gamer.setPosition(340, 326);
    this.teammates.push(gamer);
    this.physics.add.collider(this.player.sprite, gamer.sprite);

    const vibe = new Teammate(this, 'vibeManager', lang);
    vibe.setPosition(920, 344);
    this.teammates.push(vibe);
    this.physics.add.collider(this.player.sprite, vibe.sprite);

    // Interactables
    this.interactionManager.register({
      id: 'mess_counter',
      kind: 'object',
      x: 640,
      y: 230,
      ringX: 640,
      ringY: 222,
      radius: 105
    });
    this.addBeacon(640, 134, 'Food Counter ↓', 'Food Counter ↓');

    this.interactionManager.register({
      id: 'mess_banter',
      kind: 'npc',
      x: 340,
      y: 326,
      ringX: 340,
      ringY: 324,
      radius: 96
    });

    this.interactionManager.register({
      id: 'return_hostel',
      kind: 'object',
      x: 640,
      y: 678,
      ringX: 640,
      ringY: 676,
      radius: 88
    });
    this.addBeacon(640, 686, '↑ Room 204', '↑ Room 204');

    this.physics.add.collider(this.player.sprite, this.colliders);

    this.cameras.main.setBackgroundColor('#5c4639');
    this.fitToViewport(this.scale.width, this.scale.height);
    this.cameras.main.fadeIn(220, 45, 34, 28);

    this.resizeHandler = (size: Phaser.Structs.Size) => this.fitToViewport(size.width, size.height);
    this.scale.on('resize', this.resizeHandler);

    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Keyboard plugin unavailable');
    keyboard.enabled = true;
    keyboard.resetKeys();
    this.escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.input.on('pointerdown', () => {
      if (!this.isLocked()) focusGameCanvas();
    });

    this.bindBusEvents();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    (
      window as Window & {
        __GROUP_PROJECT_DEBUG__?: { getPlayer: () => PlayerInputDebugState; location: string };
      }
    ).__GROUP_PROJECT_DEBUG__ = {
      getPlayer: () => this.player.getDebugState(),
      location: 'mess'
    };

    gameBus.emit('scene:location-ready', 'mess');
    gameBus.emit('state:changed', undefined);
    audioManager.playTrack('mess');
    focusGameCanvas();
  }

  private isLocked(): boolean {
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

  private fitToViewport(w: number, h: number): void {
    const zoom = Phaser.Math.Clamp(Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT), 0.55, 1.35);
    this.cameras.main.setZoom(zoom);
    this.cameras.main.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
  }

  private addBeacon(x: number, y: number, labelHinglish: string, labelEn: string): void {
    const c = this.add.container(x, y).setDepth(900);
    const txt = this.add
      .text(0, 0, gameState.getLanguage() === 'hinglish' ? labelHinglish : labelEn, {
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: '#2d221c',
        backgroundColor: '#fff6e3',
        padding: { x: 6, y: 2 }
      })
      .setOrigin(0.5);
    c.add(txt);
    c.setData('baseY', y);
    c.setData('phase', this.interactBeacons.length * 1.4);
    this.interactBeacons.push(c);
  }

  private addSolidRect(x: number, y: number, width: number, height: number): void {
    const zone = this.add.rectangle(x + width / 2, y + height / 2, width, height);
    zone.setVisible(false);
    this.physics.add.existing(zone, true);
    this.colliders.add(zone);
  }

  private drawMessHall(): void {
    const g = this.add.graphics().setDepth(0);
    const floorW = WORLD_WIDTH - WALL_LEFT - WALL_RIGHT;
    const floorH = WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM;

    g.fillStyle(0x5c4639, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Mess hall cream-mint back wall
    g.fillStyle(0xe5e3d0, 1);
    g.fillRect(WALL_LEFT, 16, floorW, WALL_TOP - 16);
    g.fillStyle(0xc8d4c5, 1);
    g.fillRect(WALL_LEFT, WALL_TOP - 24, floorW, 24);

    // Bright clean mess tiled floor
    g.fillStyle(0xf2ebd9, 1);
    g.fillRect(WALL_LEFT, WALL_TOP, floorW, floorH);
    g.lineStyle(1, 0xd4cbb4, 0.22);
    for (let x = WALL_LEFT + 80; x < WORLD_WIDTH - WALL_RIGHT; x += 80) {
      g.lineBetween(x, WALL_TOP, x, WORLD_HEIGHT - WALL_BOTTOM);
    }
    for (let y = WALL_TOP + 80; y < WORLD_HEIGHT - WALL_BOTTOM; y += 80) {
      g.lineBetween(WALL_LEFT, y, WORLD_WIDTH - WALL_RIGHT, y);
    }

    // Wall outline
    g.lineStyle(4, INK, 1);
    g.strokeRect(WALL_LEFT, 16, floorW, WORLD_HEIGHT - WALL_BOTTOM - 16);
    g.lineStyle(2.5, INK, 0.85);
    g.lineBetween(WALL_LEFT, WALL_TOP, WORLD_WIDTH - WALL_RIGHT, WALL_TOP);

    // Fluorescent tube lights on back wall
    for (const lx of [220, 640, 1020]) {
      g.fillStyle(0xfffef7, 1);
      g.fillRoundedRect(lx - 75, 26, 150, 11, 5);
      g.lineStyle(2, INK, 1);
      g.strokeRoundedRect(lx - 75, 26, 150, 11, 5);
    }

    // Mess menu blackboard (left of counter)
    g.fillStyle(0x2e4038, 1);
    g.fillRoundedRect(110, 34, 170, 56, 5);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(110, 34, 170, 56, 5);
    this.add
      .text(195, 62, 'MESS MENU\nDAL • ALOO • ROTI', {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '11px',
        align: 'center',
        color: '#fff6e0'
      })
      .setOrigin(0.5)
      .setDepth(5);

    // Exit door back to hostel corridor
    g.fillStyle(0x9a6239, 1);
    g.fillRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
  }

  private placeFurniture(): void {
    // Serving counter (top center)
    this.add.image(640, 158, 'prop_mess_counter').setDepth(100 + 206);
    this.addSolidRect(424, 116, 432, 92);

    // Steel water cooler (top right)
    this.add.image(1140, 164, 'prop_water_cooler').setDepth(100 + 200);
    this.addSolidRect(1106, 128, 68, 74);

    // Mess dustbin near exit
    this.add.image(1140, 626, 'prop_dustbin').setDepth(100 + 642);
    this.addSolidRect(1122, 610, 36, 34);

    // 3 Long Hostel Mess Tables
    const tables: Array<[number, number]> = [
      [280, 466],
      [990, 466],
      [640, 412]
    ];
    for (const [tx, ty] of tables) {
      this.add.image(tx, ty, 'prop_mess_table').setDepth(100 + ty + 52);
      this.addSolidRect(tx - 122, ty - 42, 244, 96);
    }
  }

  private bindBusEvents(): void {
    this.unsubscribers.push(
      gameBus.on('dialogue:open', () => {
        this.dialogueOpen = true;
        this.syncLock();
      }),
      gameBus.on('dialogue:close', () => {
        this.dialogueOpen = false;
        this.syncLock();
      }),
      gameBus.on('activity:open', () => {
        this.activityOpen = true;
        this.syncLock();
      }),
      gameBus.on('activity:close', () => {
        this.activityOpen = false;
        this.syncLock();
      }),
      gameBus.on('event:open', () => {
        this.eventOpen = true;
        this.syncLock();
      }),
      gameBus.on('event:close', () => {
        this.eventOpen = false;
        this.syncLock();
      }),
      gameBus.on('ui:open-settings', () => {
        this.settingsOpen = true;
        this.syncLock();
      }),
      gameBus.on('ui:close-settings', () => {
        this.settingsOpen = false;
        this.syncLock();
      }),
      gameBus.on('phone:open', () => {
        this.phoneOpen = true;
        this.syncLock();
      }),
      gameBus.on('phone:close', () => {
        this.phoneOpen = false;
        this.syncLock();
      }),
      gameBus.on('disaster:open', () => {
        this.disasterOpen = true;
        this.syncLock();
      }),
      gameBus.on('disaster:close', () => {
        this.disasterOpen = false;
        this.syncLock();
      }),
      gameBus.on('faculty-bomb:open', () => {
        this.facultyBombOpen = true;
        this.syncLock();
      }),
      gameBus.on('faculty-bomb:close', () => {
        this.facultyBombOpen = false;
        this.syncLock();
      }),
      gameBus.on('language:changed', (lang) => {
        for (const npc of this.teammates) npc.updateLanguage(lang);
      }),
      gameBus.on('camera:impact', (level) => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        if (!reduced && this.cameras?.main) {
          this.cameras.main.shake(level === 'major' ? 210 : 120, level === 'major' ? 0.004 : 0.002);
        }
      }),
      gameBus.on('deadline:panic', () => {
        this.disasterOpen = true;
        this.syncLock();
      }),
      gameBus.on('location:travel', (dest) => {
        if (dest === 'hostel') {
          locationTransition.transitionTo(this, 'HostelScene', 'hostel', () => {
            applyStatEffects({ energy: -3 });
            advanceTime(10, 'Return to Room 204');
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

  private syncLock(): void {
    const locked = this.isLocked();
    this.player.setMovementLocked(locked);
    this.interactionManager.setLocked(locked);
    if (!locked) focusGameCanvas();
  }

  private cleanup(): void {
    if (this.resizeHandler) {
      this.scale.off('resize', this.resizeHandler);
      this.resizeHandler = undefined;
    }
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
    this.player.destroy();
    this.interactionManager.clear();
  }

  public update(time: number, delta: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.escKey) && !this.isLocked()) {
      gameBus.emit('ui:open-settings', undefined);
    }
    this.player.update(delta);
    for (const npc of this.teammates) npc.update(time);
    this.interactionManager.update(this.player.sprite.x, this.player.sprite.y, time);

    for (const beacon of this.interactBeacons) {
      const baseY = beacon.getData('baseY') as number;
      const phase = beacon.getData('phase') as number;
      beacon.setY(baseY + Math.sin(time * 0.004 + phase) * 2.5);
    }
  }
}
