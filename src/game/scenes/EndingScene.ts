import Phaser from 'phaser';
import { getLocale } from '../../data/locales';
import { audioManager } from '../audio/AudioManager';
import { gameBus } from '../events/GameBus';
import { evaluateEnding, type EndingId, type EndingOutcome } from '../systems/EndingSystem';
import { gameState } from '../systems/GameState';
import { formatTimeRemaining } from '../systems/TimeSystem';

const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 740;
const INK = 0x2d221c;

export interface EndingSceneData {
  forceEndingId?: EndingId;
}

export class EndingScene extends Phaser.Scene {
  private outcome!: EndingOutcome;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private beatTimers: Phaser.Time.TimerEvent[] = [];
  private squadSprites: Phaser.GameObjects.Image[] = [];
  private screenTitleText!: Phaser.GameObjects.Text;
  private screenSubText!: Phaser.GameObjects.Text;
  private gradeStampGroup!: Phaser.GameObjects.Container;
  private summaryDomEl?: HTMLDivElement;
  private skipBtnEl?: HTMLButtonElement;
  private beat = 0;

  constructor() {
    super({ key: 'EndingScene' });
  }

  public create(data?: EndingSceneData): void {
    gameState.getState().currentLocation = 'ending';
    this.outcome = evaluateEnding(data?.forceEndingId);
    this.beatTimers = [];
    this.squadSprites = [];
    this.beat = 0;

    this.drawClassroom();
    this.placeCharactersAndProjector();
    this.mountCinematicUI();

    this.cameras.main.setBackgroundColor('#4a3c34');
    this.fitToViewport(this.scale.width, this.scale.height);
    this.cameras.main.fadeIn(350, 45, 34, 28);

    this.resizeHandler = (size: Phaser.Structs.Size) => this.fitToViewport(size.width, size.height);
    this.scale.on('resize', this.resizeHandler);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    // Sequenced classroom presentation beats (~6.2 seconds total)
    audioManager.playTrack('classroom');
    this.scheduleBeats();
    gameBus.emit('scene:ending-ready', undefined);
  }

  private fitToViewport(w: number, h: number): void {
    const zoom = Phaser.Math.Clamp(Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT), 0.55, 1.35);
    this.cameras.main.setZoom(zoom);
    this.cameras.main.centerOn(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
  }

  private drawClassroom(): void {
    const g = this.add.graphics().setDepth(0);

    // Outer frame
    g.fillStyle(0x4a3c34, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Classroom front wall
    g.fillStyle(0xebe0c9, 1);
    g.fillRect(56, 20, WORLD_WIDTH - 112, 270);

    // Classroom floor
    g.fillStyle(0xe2d2b5, 1);
    g.fillRect(56, 290, WORLD_WIDTH - 112, WORLD_HEIGHT - 336);
    g.lineStyle(3, INK, 1);
    g.strokeRect(56, 20, WORLD_WIDTH - 112, WORLD_HEIGHT - 66);
    g.lineBetween(56, 290, WORLD_WIDTH - 56, 290);

    // Classic green classroom chalkboard
    g.fillStyle(0x2f4d3f, 1);
    g.fillRoundedRect(140, 46, 1000, 208, 8);
    g.lineStyle(4, 0x8c5a3a, 1);
    g.strokeRoundedRect(140, 46, 1000, 208, 8);

    // Pulled-down white projector screen in center
    g.fillStyle(0xfff9ee, 1);
    g.fillRoundedRect(410, 56, 460, 196, 6);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(410, 56, 460, 196, 6);

    // Teacher's wooden podium on left
    g.fillStyle(0x9a6239, 1);
    g.fillRoundedRect(170, 344, 118, 72, 8);
    g.lineStyle(3, INK, 1);
    g.strokeRoundedRect(170, 344, 118, 72, 8);

    // Classroom student benches in foreground
    for (let row = 0; row < 2; row += 1) {
      const by = 528 + row * 94;
      for (const bx of [210, 680]) {
        g.fillStyle(0xb67b4b, 1);
        g.fillRoundedRect(bx, by, 390, 46, 6);
        g.lineStyle(2.5, INK, 1);
        g.strokeRoundedRect(bx, by, 390, 46, 6);
      }
    }
  }

  private placeCharactersAndProjector(): void {
    const lang = gameState.getLanguage();

    this.screenTitleText = this.add
      .text(640, 116, 'GROUP PROJECT.exe', {
        fontFamily: 'Fraunces, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#2d221c'
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.screenSubText = this.add
      .text(640, 166, lang === 'hinglish' ? 'Presentation shuru ho rahi hai...' : 'Starting live demo...', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#6c5a4e',
        align: 'center',
        wordWrap: { width: 400 }
      })
      .setOrigin(0.5)
      .setDepth(10);

    // Professor silhouette standing behind podium
    const prof = this.add.graphics().setDepth(20);
    prof.fillStyle(0x475569, 1);
    prof.fillRoundedRect(204, 306, 48, 48, 12);
    prof.lineStyle(2.8, INK, 1);
    prof.strokeRoundedRect(204, 306, 48, 48, 12);
    prof.fillStyle(0xd89b6c, 1);
    prof.fillCircle(228, 286, 18);
    prof.strokeCircle(228, 286, 18);
    prof.fillStyle(0x94a3b8, 1);
    prof.fillRect(212, 272, 32, 8);

    // Four teammates lined up before the projector screen
    const keys = ['char_player', 'char_gamer', 'char_loverboy', 'char_vibe'];
    const xs = [485, 588, 692, 795];
    for (let i = 0; i < keys.length; i += 1) {
      const sp = this.add
        .image(xs[i], 390, keys[i])
        .setOrigin(0.5, 0.9)
        .setDepth(100 + 390);
      this.squadSprites.push(sp);
    }

    // Grade stamp container (hidden until Beat 3)
    this.gradeStampGroup = this.add.container(980, 152).setDepth(30).setAlpha(0).setScale(1.8);
    const stampBg = this.add.circle(0, 0, 56, 0xfff8eb, 1);
    const stampColor =
      this.outcome.id === 'absolute_cinema'
        ? 0x2a7b88
        : this.outcome.id === 'barely_submitted'
          ? 0x6a8d59
          : this.outcome.id === 'chai_fellowship'
            ? 0xd98c2b
            : 0xd95d4c;
    stampBg.setStrokeStyle(5, stampColor, 1);
    const gradeTxt = this.add
      .text(0, 0, this.outcome.grade, {
        fontFamily: 'Fraunces, Georgia, serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: `#${stampColor.toString(16).padStart(6, '0')}`
      })
      .setOrigin(0.5);
    this.gradeStampGroup.add([stampBg, gradeTxt]);
  }

  private mountCinematicUI(): void {
    const uiRoot = document.getElementById('ui-root');
    if (!uiRoot) return;
    const t = getLocale(gameState.getLanguage());

    this.skipBtnEl = document.createElement('button');
    this.skipBtnEl.type = 'button';
    this.skipBtnEl.className = 'ending-skip-btn ui-interactive';
    this.skipBtnEl.textContent = t.activities.skipCinematicButton;
    this.skipBtnEl.addEventListener('click', () => {
      this.skipToFinalSummary();
    });
    uiRoot.appendChild(this.skipBtnEl);
  }

  private scheduleBeats(): void {
    const lang = gameState.getLanguage();

    // Beat 1 (1.5s): Professor reviews & reacts
    this.beatTimers.push(
      this.time.delayedCall(1500, () => {
        this.beat = 1;
        this.screenSubText.setText(this.outcome.professorLine[lang]);
      })
    );

    // Beat 2 (3.3s): Grade stamp slams onto chalkboard + squad reacts
    this.beatTimers.push(
      this.time.delayedCall(3300, () => {
        this.beat = 2;
        this.screenTitleText.setText(this.outcome.title[lang]);
        this.screenSubText.setText(this.outcome.teamReaction[lang]);
        audioManager.playSfx('grade_stamp');
        audioManager.playEndingResolution(this.outcome.id);
        this.tweens.add({
          targets: this.gradeStampGroup,
          alpha: 1,
          scale: 1,
          angle: -8,
          duration: 380,
          ease: 'Back.easeOut'
        });
      })
    );

    // Beat 3 (5.6s): Show final editorial summary & replay options
    this.beatTimers.push(
      this.time.delayedCall(5600, () => {
        this.showFinalSummary();
      })
    );
  }

  private skipToFinalSummary(): void {
    for (const timer of this.beatTimers) timer.remove(false);
    this.beatTimers = [];
    const lang = gameState.getLanguage();
    this.beat = 2;
    this.screenTitleText.setText(this.outcome.title[lang]);
    this.screenSubText.setText(this.outcome.teamReaction[lang]);
    this.gradeStampGroup.setAlpha(1).setScale(1).setAngle(-8);
    this.showFinalSummary();
  }

  private showFinalSummary(): void {
    if (this.summaryDomEl) return;
    this.skipBtnEl?.remove();
    this.skipBtnEl = undefined;

    const uiRoot = document.getElementById('ui-root');
    if (!uiRoot) return;

    const lang = gameState.getLanguage();
    const t = getLocale(lang);

    const wrap = document.createElement('div');
    wrap.className = 'ending-summary-wrap ui-interactive';

    const card = document.createElement('section');
    card.className = 'ending-summary-card';
    card.setAttribute('role', 'dialog');

    const top = document.createElement('div');
    top.className = 'ending-summary-top';

    const titleStack = document.createElement('div');
    const kicker = document.createElement('span');
    kicker.className = 'editorial-kicker';
    kicker.textContent = 'CLASSROOM VERDICT';
    const h2 = document.createElement('h2');
    h2.className = 'ending-title';
    h2.textContent = this.outcome.title[lang];
    titleStack.append(kicker, h2);

    const gradeBadge = document.createElement('div');
    gradeBadge.className = 'ending-grade-badge';
    gradeBadge.textContent = this.outcome.grade;

    top.append(titleStack, gradeBadge);

    const profQuote = document.createElement('blockquote');
    profQuote.className = 'story-quote';
    profQuote.textContent = this.outcome.professorLine[lang];

    const narrative = document.createElement('p');
    narrative.className = 'story-body';
    narrative.textContent = this.outcome.narrative[lang];

    const stats = document.createElement('div');
    stats.className = 'team-strip';

    const s1 = document.createElement('span');
    s1.className = 'mini-stat mini-stat-accent';
    s1.textContent = `${t.activities.runSummaryProject}: ${this.outcome.completion}%`;

    const s2 = document.createElement('span');
    s2.className = 'mini-stat';
    s2.textContent = `${t.activities.runSummaryTime}: ${formatTimeRemaining(
      this.outcome.timeRemaining,
      t.hud.hoursShort,
      t.hud.minsShort
    )}`;

    const s3 = document.createElement('span');
    s3.className = 'mini-stat';
    s3.textContent = `${t.activities.runSummaryMorale}: ${this.outcome.morale}/100`;

    stats.append(s1, s2, s3);

    const actions = document.createElement('div');
    actions.className = 'settings-actions';

    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'btn';
    menuBtn.textContent = t.activities.mainMenuButton;
    menuBtn.addEventListener('click', () => {
      menuBtn.blur();
      this.scene.start('TitleScene');
    });

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'btn btn-primary';
    replayBtn.textContent = t.activities.playAgainButton;
    replayBtn.addEventListener('click', () => {
      replayBtn.blur();
      gameState.resetRun();
      this.scene.start('HostelScene');
    });

    actions.append(menuBtn, replayBtn);
    card.append(top, profQuote, narrative, stats, actions);
    wrap.appendChild(card);
    uiRoot.appendChild(wrap);
    this.summaryDomEl = wrap;
  }

  private cleanup(): void {
    if (this.resizeHandler) {
      this.scale.off('resize', this.resizeHandler);
      this.resizeHandler = undefined;
    }
    for (const timer of this.beatTimers) timer.remove(false);
    this.beatTimers = [];
    this.skipBtnEl?.remove();
    this.skipBtnEl = undefined;
    this.summaryDomEl?.remove();
    this.summaryDomEl = undefined;
  }

  public update(time: number): void {
    // Subtle character reactions during presentation
    for (let i = 0; i < this.squadSprites.length; i += 1) {
      const sp = this.squadSprites[i];
      if (this.beat >= 2 && this.outcome.id === 'absolute_cinema') {
        sp.setY(390 - Math.abs(Math.sin(time * 0.009 + i * 0.8)) * 12);
      } else if (this.beat >= 2 && this.outcome.id === 'blame_game') {
        sp.setAngle(Math.sin(time * 0.005 + i) * 2);
      } else {
        sp.setY(390 + Math.sin(time * 0.003 + i) * 1.6);
      }
    }
  }
}
