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
const WALL_TOP = 112;
const WALL_BOTTOM = 46;
const INK = 0x2d221c;

export class ChaiScene extends Phaser.Scene {
  private player!: Player;
  private teammates: Teammate[] = [];
  private interactionManager!: InteractionManager;
  private colliders!: Phaser.Physics.Arcade.StaticGroup;
  private interactBeacons: Phaser.GameObjects.Container[] = [];
  private stringBulbs: Phaser.GameObjects.Arc[] = [];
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
    super({ key: 'ChaiScene' });
  }

  public create(): void {
    gameState.getState().currentLocation = 'chai';
    this.teammates = [];
    this.interactBeacons = [];
    this.stringBulbs = [];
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
    this.drawChaiCourtyard();
    this.placeProps();

    this.player = new Player(this, 640, 604);
    this.interactionManager = new InteractionManager(this);

    const lang = gameState.getLanguage();
    const vibe = new Teammate(this, 'vibeManager', lang);
    vibe.setPosition(874, 392);
    this.teammates.push(vibe);
    this.physics.add.collider(this.player.sprite, vibe.sprite);

    const loverboy = new Teammate(this, 'loverboy', lang);
    loverboy.setPosition(362, 412);
    this.teammates.push(loverboy);
    this.physics.add.collider(this.player.sprite, loverboy.sprite);

    // Interactables
    this.interactionManager.register({
      id: 'chai_counter',
      kind: 'object',
      x: 640,
      y: 264,
      ringX: 640,
      ringY: 256,
      radius: 105
    });
    this.addBeacon(640, 148, 'Chai & Bun Maska ↓', 'Chai & Snacks ↓');

    this.interactionManager.register({
      id: 'chai_talk',
      kind: 'npc',
      x: 874,
      y: 392,
      ringX: 874,
      ringY: 390,
      radius: 98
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

    this.cameras.main.setBackgroundColor('#362925');
    this.fitToViewport(this.scale.width, this.scale.height);
    this.cameras.main.fadeIn(220, 36, 25, 22);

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
      location: 'chai'
    };

    gameBus.emit('scene:location-ready', 'chai');
    gameBus.emit('state:changed', undefined);
    audioManager.playTrack('chai');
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

  private drawChaiCourtyard(): void {
    const g = this.add.graphics().setDepth(0);
    const areaW = WORLD_WIDTH - WALL_LEFT - WALL_RIGHT;
    const areaH = WORLD_HEIGHT - WALL_TOP - WALL_BOTTOM;

    // Warm dark evening surround
    g.fillStyle(0x362925, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Dusk twilight sky & roadside compound wall at top
    g.fillStyle(0x463a52, 1);
    g.fillRect(WALL_LEFT, 16, areaW, 44);
    g.fillStyle(0x6e4e4a, 1);
    g.fillRect(WALL_LEFT, 60, areaW, WALL_TOP - 60);

    // Warm brick-stone roadside tapri ground
    g.fillStyle(0xd9be98, 1);
    g.fillRect(WALL_LEFT, WALL_TOP, areaW, areaH);
    g.lineStyle(1, 0xb89970, 0.25);
    for (let y = WALL_TOP + 48; y < WORLD_HEIGHT - WALL_BOTTOM; y += 48) {
      g.lineBetween(WALL_LEFT, y, WORLD_WIDTH - WALL_RIGHT, y);
    }

    // Warm golden ambient light pools around tapri & seating
    g.fillStyle(0xffb84d, 0.16);
    g.fillCircle(640, 260, 220);
    g.fillCircle(910, 420, 140);
    g.fillCircle(340, 420, 140);

    // Painted roadside chai signboard (positioned cleanly below HUD bar)
    g.fillStyle(0xfff1cc, 1);
    g.fillRoundedRect(510, 62, 260, 38, 6);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(510, 62, 260, 38, 6);
    this.add
      .text(640, 81, 'SHARMA CHAI TAPRI · CUTTING ₹10', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2d221c'
      })
      .setOrigin(0.5)
      .setDepth(5);

    // Roadside neem tree canopy peeking in top-left & top-right corners
    g.fillStyle(0x3f6e49, 1);
    g.fillCircle(104, 132, 58);
    g.fillCircle(164, 108, 46);
    g.fillCircle(1168, 138, 60);
    g.lineStyle(3, INK, 0.85);
    g.strokeCircle(104, 132, 58);
    g.strokeCircle(1168, 138, 60);

    // Evening string lights draped across tapri yard
    g.lineStyle(1.8, INK, 0.7);
    g.lineBetween(160, 96, 510, 74);
    g.lineBetween(770, 74, 1110, 96);
    for (const bx of [230, 310, 390, 460, 820, 900, 980, 1050]) {
      const halo = this.add.circle(bx, 86, 12, 0xffc857, 0.28).setDepth(9);
      const bulb = this.add.circle(bx, 86, 3.5, 0xfff6d1, 0.98).setDepth(10);
      bulb.setData('halo', halo);
      bulb.setData('phase', bx * 0.02);
      this.stringBulbs.push(bulb);
    }

    // Crisp outer frame
    g.lineStyle(4, INK, 1);
    g.strokeRect(WALL_LEFT, 16, areaW, WORLD_HEIGHT - WALL_BOTTOM - 16);

    // Path back to hostel at bottom
    g.fillStyle(0x8e6b4f, 1);
    g.fillRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(574, WORLD_HEIGHT - WALL_BOTTOM, 132, 38, 6);
  }

  private placeProps(): void {
    // Chai stall counter (top center)
    this.add.image(640, 182, 'prop_chai_stall').setDepth(100 + 232);
    this.addSolidRect(482, 136, 316, 104);

    // Wooden roadside benches
    this.add.image(310, 476, 'prop_chai_bench').setDepth(100 + 500);
    this.addSolidRect(222, 454, 176, 44);

    this.add.image(968, 476, 'prop_chai_bench').setDepth(100 + 500);
    this.addSolidRect(880, 454, 176, 44);

    // Plastic tapri stools
    const stools: Array<[number, number]> = [
      [256, 388],
      [444, 488],
      [836, 492],
      [1044, 388]
    ];
    for (const [sx, sy] of stools) {
      this.add.image(sx, sy, 'prop_chai_stool').setDepth(100 + sy + 14);
      this.addSolidRect(sx - 16, sy - 14, 32, 28);
    }

    // Dustbin by stall
    this.add.image(846, 206, 'prop_dustbin').setDepth(100 + 224);
    this.addSolidRect(828, 190, 34, 32);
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

    for (const bulb of this.stringBulbs) {
      const halo = bulb.getData('halo') as Phaser.GameObjects.Arc | undefined;
      const phase = bulb.getData('phase') as number;
      halo?.setAlpha(0.2 + Math.sin(time * 0.003 + phase) * 0.1);
    }
    for (const beacon of this.interactBeacons) {
      const baseY = beacon.getData('baseY') as number;
      const phase = beacon.getData('phase') as number;
      beacon.setY(baseY + Math.sin(time * 0.004 + phase) * 2.5);
    }
  }
}
