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
const WALL_TOP = 166;
const WALL_BOTTOM = 46;
const INK = 0x2d221c;

export class TerraceScene extends Phaser.Scene {
  private player!: Player;
  private teammates: Teammate[] = [];
  private interactionManager!: InteractionManager;
  private colliders!: Phaser.Physics.Arcade.StaticGroup;
  private interactBeacons: Phaser.GameObjects.Container[] = [];
  private breezeLines: Phaser.GameObjects.Rectangle[] = [];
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
    super({ key: 'TerraceScene' });
  }

  public create(): void {
    gameState.getState().currentLocation = 'terrace';
    this.teammates = [];
    this.interactBeacons = [];
    this.breezeLines = [];
    this.dialogueOpen = false;
    this.activityOpen = false;
    this.eventOpen = false;
    this.settingsOpen = false;
    this.phoneOpen = false;
    this.disasterOpen = false;
    this.facultyBombOpen = false;

    this.physics.world.setBounds(
      WALL_LEFT + 10,
      WALL_TOP + 10,
      WORLD_WIDTH - WALL_LEFT - WALL_RIGHT - 20,
      WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM - 20
    );

    this.colliders = this.physics.add.staticGroup();
    this.drawRooftop();
    this.placeProps();
    this.spawnBreezeParticles();

    this.player = new Player(this, 640, 604);
    this.interactionManager = new InteractionManager(this);

    const lang = gameState.getLanguage();
    const loverboy = new Teammate(this, 'loverboy', lang);
    loverboy.setPosition(834, 340);
    this.teammates.push(loverboy);
    this.physics.add.collider(this.player.sprite, loverboy.sprite);

    // Interactables
    this.interactionManager.register({
      id: 'terrace_bench',
      kind: 'object',
      x: 610,
      y: 344,
      ringX: 610,
      ringY: 338,
      radius: 102
    });
    this.addBeacon(610, 260, 'Sunset Bench · Rest ↓', 'Sunset Bench · Rest ↓');

    this.interactionManager.register({
      id: 'terrace_talk',
      kind: 'npc',
      x: 834,
      y: 340,
      ringX: 834,
      ringY: 338,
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

    this.cameras.main.setBackgroundColor('#5b3e42');
    this.fitToViewport(this.scale.width, this.scale.height);
    this.cameras.main.fadeIn(240, 90, 56, 52);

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
      location: 'terrace'
    };

    gameBus.emit('scene:location-ready', 'terrace');
    gameBus.emit('state:changed', undefined);
    audioManager.playTrack('terrace');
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

  private drawRooftop(): void {
    const g = this.add.graphics().setDepth(0);
    const areaW = WORLD_WIDTH - WALL_LEFT - WALL_RIGHT;
    const areaH = WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM;

    g.fillStyle(0x5b3e42, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Rich warm sunset horizon above the north parapet
    g.fillStyle(0x7c4d6b, 1);
    g.fillRect(WALL_LEFT, 16, areaW, 42);
    g.fillStyle(0xd96e59, 1);
    g.fillRect(WALL_LEFT, 58, areaW, 38);
    g.fillStyle(0xf6a962, 1);
    g.fillRect(WALL_LEFT, 96, areaW, 40);
    g.fillStyle(0xffe19c, 1);
    g.fillRect(WALL_LEFT, 136, areaW, 20);

    // Glowing setting sun
    g.fillStyle(0xfff5d6, 0.92);
    g.fillCircle(640, 128, 30);

    // Distant campus building silhouettes along horizon
    g.fillStyle(0x4a3342, 0.78);
    const buildings: Array<[number, number, number]> = [
      [110, 62, 84],
      [210, 48, 60],
      [340, 74, 52],
      [880, 68, 72],
      [980, 52, 58],
      [1070, 86, 66]
    ];
    for (const [bx, bw, bh] of buildings) {
      g.fillRect(bx, 152 - bh, bw, bh);
    }

    // Sturdy, safe chest-high concrete parapet wall
    g.fillStyle(0xc9b49a, 1);
    g.fillRect(WALL_LEFT, 146, areaW, 24);
    g.lineStyle(3, INK, 1);
    g.strokeRect(WALL_LEFT, 146, areaW, 24);

    // Warm sun-baked concrete terrace floor
    g.fillStyle(0xdfd0bc, 1);
    g.fillRect(WALL_LEFT, WALL_TOP, areaW, areaH);
    // Subtle expansion joints
    g.lineStyle(1.4, 0xbfa98e, 0.35);
    for (let x = WALL_LEFT + 146; x < WORLD_WIDTH - WALL_RIGHT; x += 146) {
      g.lineBetween(x, WALL_TOP, x, WORLD_HEIGHT - WALL_BOTTOM);
    }
    for (let y = WALL_TOP + 130; y < WORLD_HEIGHT - WALL_BOTTOM; y += 130) {
      g.lineBetween(WALL_LEFT, y, WORLD_WIDTH - WALL_RIGHT, y);
    }

    // Soft sunset golden glow across terrace floor
    g.fillStyle(0xffa952, 0.14);
    g.fillRect(WALL_LEFT, WALL_TOP, areaW, areaH);

    // Crisp terrace boundary
    g.lineStyle(4, INK, 1);
    g.strokeRect(WALL_LEFT, 16, areaW, WORLD_HEIGHT - WALL_BOTTOM - 16);

    // Staircase door back down to hostel floor
    g.fillStyle(0x8e5938, 1);
    g.fillRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
  }

  private placeProps(): void {
    // Iconic overhead black water tank (top-left)
    this.add.image(180, 260, 'prop_water_tank').setDepth(100 + 318);
    this.addSolidRect(120, 206, 120, 114);

    // Safe rooftop bench facing sunset view
    this.add.image(610, 296, 'prop_terrace_bench').setDepth(100 + 324);
    this.addSolidRect(514, 270, 192, 54);

    // Terracotta potted plants around the safe inner terrace perimeter
    const plants: Array<[number, number]> = [
      [350, 214],
      [960, 214],
      [1132, 260],
      [142, 594],
      [1132, 594]
    ];
    for (const [px, py] of plants) {
      this.add.image(px, py, 'prop_potted_plant').setDepth(100 + py + 22);
      this.addSolidRect(px - 22, py - 18, 44, 38);
    }
  }

  private spawnBreezeParticles(): void {
    for (let i = 0; i < 9; i += 1) {
      const line = this.add
        .rectangle(
          120 + i * 130,
          220 + ((i * 73) % 380),
          38 + (i % 3) * 14,
          2.2,
          0xfff6e0,
          0.32
        )
        .setDepth(860);
      line.setData('speed', 0.045 + (i % 4) * 0.014);
      this.breezeLines.push(line);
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
            applyStatEffects({ energy: -2 });
            advanceTime(5, 'Return to Room 204');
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

    // Gentle rooftop breeze drift
    for (const line of this.breezeLines) {
      const speed = line.getData('speed') as number;
      line.x += delta * speed;
      if (line.x > WORLD_WIDTH - WALL_RIGHT - 20) {
        line.x = WALL_LEFT + 20;
      }
    }

    for (const beacon of this.interactBeacons) {
      const baseY = beacon.getData('baseY') as number;
      const phase = beacon.getData('phase') as number;
      beacon.setY(baseY + Math.sin(time * 0.004 + phase) * 2.5);
    }
  }
}
