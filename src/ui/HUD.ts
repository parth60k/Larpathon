import { getLocale } from '../data/locales';
import { audioManager } from '../game/audio/AudioManager';
import { gameBus } from '../game/events/GameBus';
import { gameState } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';
import { getOverallProjectCompletion } from '../game/systems/TaskSystem';
import { formatTimeRemaining } from '../game/systems/TimeSystem';

interface MeterRefs {
  labelEl: HTMLSpanElement;
  valueEl: HTMLSpanElement;
  fillEl: HTMLDivElement;
}

export class HUDUI {
  private container: HTMLDivElement;
  private cornerPanel: HTMLElement;
  private deadlineChipEl!: HTMLDivElement;
  private progressChipEl!: HTMLDivElement;
  private deadlineLabelEl!: HTMLSpanElement;
  private deadlineValueEl!: HTMLSpanElement;
  private progressLabelEl!: HTMLSpanElement;
  private progressValueEl!: HTMLSpanElement;

  private hungerWrapEl!: HTMLDivElement;
  private energyWrapEl!: HTMLDivElement;
  private hungerMeter!: MeterRefs;
  private energyMeter!: MeterRefs;

  private phoneBtnEl!: HTMLButtonElement;
  private phoneLabelEl!: HTMLSpanElement;
  private phoneBadgeEl!: HTMLSpanElement;
  private menuBtnEl!: HTMLButtonElement;
  private muteBtnEl!: HTMLButtonElement;
  private isGameplayVisible = false;
  private blockingOverlayCount = 0;
  private vignetteEl!: HTMLDivElement;
  private timeDeltaEl!: HTMLDivElement;
  private timeDeltaClockEl!: HTMLDivElement;
  private timeDeltaAmountEl!: HTMLDivElement;
  private timeDeltaReasonEl!: HTMLDivElement;
  private timeQueue: Array<{ fromClock: string; toClock: string; deltaMinutes: number; label: string }> = [];
  private timeShowing = false;
  private timeDeltaTimer?: number;
  private cueToastEl!: HTMLDivElement;
  private cueTagEl!: HTMLSpanElement;
  private cueTextEl!: HTMLSpanElement;
  private cueSkipBtn!: HTMLButtonElement;
  private toastEl!: HTMLDivElement;
  private toastTimer?: number;
  private cueTimer?: number;
  private lastShownEpisode = 0;

  constructor(root: HTMLElement) {
    this.container = document.createElement('div');
    this.container.className = 'hidden';

    // Compact indie corner HUD (top-left): ONLY Deadline, Project %, Hunger, Energy
    this.cornerPanel = document.createElement('aside');
    this.cornerPanel.className = 'indie-hud';
    this.cornerPanel.setAttribute('aria-label', 'Game Status');

    const topStats = document.createElement('div');
    topStats.className = 'indie-hud-row';

    this.deadlineChipEl = document.createElement('div');
    this.deadlineChipEl.className = 'indie-stat';
    this.deadlineLabelEl = document.createElement('span');
    this.deadlineLabelEl.className = 'indie-stat-label';
    this.deadlineValueEl = document.createElement('span');
    this.deadlineValueEl.className = 'indie-stat-val';
    this.deadlineChipEl.append(this.deadlineLabelEl, this.deadlineValueEl);

    this.progressChipEl = document.createElement('div');
    this.progressChipEl.className = 'indie-stat';
    this.progressLabelEl = document.createElement('span');
    this.progressLabelEl.className = 'indie-stat-label';
    this.progressValueEl = document.createElement('span');
    this.progressValueEl.className = 'indie-stat-val';
    this.progressChipEl.append(this.progressLabelEl, this.progressValueEl);

    topStats.append(this.deadlineChipEl, this.progressChipEl);

    const barsCol = document.createElement('div');
    barsCol.className = 'indie-bars';

    const hunger = this.createMeter('hunger');
    this.hungerWrapEl = hunger.el;
    this.hungerMeter = hunger.refs;

    const energy = this.createMeter('energy');
    this.energyWrapEl = energy.el;
    this.energyMeter = energy.refs;

    barsCol.append(hunger.el, energy.el);
    this.cornerPanel.append(topStats, barsCol);

    // Subtle top-right Phone + Audio + Menu cluster
    const topRight = document.createElement('div');
    topRight.className = 'indie-top-right ui-interactive';

    this.phoneBtnEl = document.createElement('button');
    this.phoneBtnEl.type = 'button';
    this.phoneBtnEl.className = 'indie-menu-btn-inline indie-phone-btn';
    this.phoneLabelEl = document.createElement('span');
    this.phoneBadgeEl = document.createElement('span');
    this.phoneBadgeEl.className = 'phone-unread-badge hidden';
    this.phoneBtnEl.append(this.phoneLabelEl, this.phoneBadgeEl);
    this.phoneBtnEl.addEventListener('click', () => {
      this.phoneBtnEl.blur();
      gameBus.emit('phone:open', undefined);
    });

    this.muteBtnEl = document.createElement('button');
    this.muteBtnEl.type = 'button';
    this.muteBtnEl.className = 'indie-menu-btn-inline';
    this.muteBtnEl.addEventListener('click', () => {
      this.muteBtnEl.blur();
      audioManager.toggleMute();
      this.renderAudioButton();
    });

    this.menuBtnEl = document.createElement('button');
    this.menuBtnEl.type = 'button';
    this.menuBtnEl.className = 'indie-menu-btn-inline';
    this.menuBtnEl.addEventListener('click', () => {
      this.menuBtnEl.blur();
      audioManager.playSfx('ui_click');
      gameBus.emit('ui:open-settings', undefined);
    });
    topRight.append(this.phoneBtnEl, this.muteBtnEl, this.menuBtnEl);

    // Soft atmospheric vignette for deadline urgency stages 2 & 3 (non-blocking)
    this.vignetteEl = document.createElement('div');
    this.vignetteEl.className = 'urgency-vignette';
    this.vignetteEl.setAttribute('aria-hidden', 'true');

    // Center-screen queued time-deduction feedback (non-blocking)
    this.timeDeltaEl = document.createElement('div');
    this.timeDeltaEl.className = 'time-delta-badge time-delta-center hidden';
    this.timeDeltaEl.setAttribute('aria-live', 'polite');

    this.timeDeltaClockEl = document.createElement('div');
    this.timeDeltaClockEl.className = 'time-delta-clock';
    this.timeDeltaAmountEl = document.createElement('div');
    this.timeDeltaAmountEl.className = 'time-delta-amount';
    this.timeDeltaReasonEl = document.createElement('div');
    this.timeDeltaReasonEl.className = 'time-delta-reason';
    this.timeDeltaEl.append(this.timeDeltaClockEl, this.timeDeltaAmountEl, this.timeDeltaReasonEl);

    // Small temporary contextual story cue (auto-fades; never a permanent dashboard)
    this.cueToastEl = document.createElement('div');
    this.cueToastEl.className = 'contextual-cue ui-interactive hidden';
    this.cueTagEl = document.createElement('span');
    this.cueTagEl.className = 'cue-tag';
    this.cueTextEl = document.createElement('span');
    this.cueTextEl.className = 'cue-text';
    this.cueSkipBtn = document.createElement('button');
    this.cueSkipBtn.type = 'button';
    this.cueSkipBtn.className = 'cue-skip';
    this.cueSkipBtn.addEventListener('click', () => {
      this.cueSkipBtn.blur();
      onboarding.skip();
      this.cueToastEl.classList.add('hidden');
      const loc = getLocale(gameState.getLanguage());
      this.showToast(loc.onboarding.completedToast);
    });
    this.cueToastEl.append(this.cueTagEl, this.cueTextEl, this.cueSkipBtn);

    // Compact action feedback toast
    this.toastEl = document.createElement('div');
    this.toastEl.className = 'hud-toast hidden';
    this.toastEl.setAttribute('aria-live', 'polite');

    this.container.append(
      this.vignetteEl,
      this.cornerPanel,
      this.timeDeltaEl,
      topRight,
      this.cueToastEl,
      this.toastEl
    );
    root.appendChild(this.container);

    this.render();
    this.bindEvents();
  }

  private createMeter(kind: 'hunger' | 'energy'): { el: HTMLDivElement; refs: MeterRefs } {
    const el = document.createElement('div');
    el.className = `indie-meter meter-${kind}`;

    const labelEl = document.createElement('span');
    labelEl.className = 'indie-meter-label';

    const track = document.createElement('div');
    track.className = 'indie-meter-track';
    const fillEl = document.createElement('div');
    fillEl.className = 'indie-meter-fill';
    track.appendChild(fillEl);

    const valueEl = document.createElement('span');
    valueEl.className = 'indie-meter-val';

    el.append(labelEl, track, valueEl);
    return { el, refs: { labelEl, valueEl, fillEl } };
  }

  private updateMeter(refs: MeterRefs, label: string, value: number): void {
    refs.labelEl.textContent = label;
    refs.valueEl.textContent = `${value}`;
    refs.fillEl.style.width = `${value}%`;
  }

  private showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 3200);
  }

  private showTemporaryCue(): void {
    const ob = onboarding.getState();
    if (ob.completed) {
      this.cueToastEl.classList.add('hidden');
      return;
    }
    const t = getLocale(gameState.getLanguage());
    const epMeta = t.onboarding.episodes[ob.episode];
    this.cueTagEl.textContent = `${t.onboarding.episodePrefix} ${ob.episode}/6`;
    this.cueTextEl.textContent = `${epMeta.title} — ${epMeta.cue}`;
    this.cueSkipBtn.textContent = t.onboarding.skipButton;
    this.cueToastEl.classList.remove('hidden');

    if (this.cueTimer) window.clearTimeout(this.cueTimer);
    this.cueTimer = window.setTimeout(() => {
      this.cueToastEl.classList.add('hidden');
    }, 6500);
  }

  private bindEvents(): void {
    gameBus.on('scene:hostel-ready', () => {
      this.isGameplayVisible = true;
      this.blockingOverlayCount = 0;
      this.container.classList.remove('hidden');
      this.render();
      if (!onboarding.isComplete()) {
        this.lastShownEpisode = onboarding.getState().episode;
        this.showTemporaryCue();
      }
    });

    gameBus.on('scene:location-ready', () => {
      this.isGameplayVisible = true;
      this.blockingOverlayCount = 0;
      this.container.classList.remove('hidden');
      this.render();
    });

    gameBus.on('scene:title-ready', () => {
      this.isGameplayVisible = false;
      this.blockingOverlayCount = 0;
      this.container.classList.add('hidden');
    });

    gameBus.on('scene:ending-ready', () => {
      this.isGameplayVisible = false;
      this.blockingOverlayCount = 0;
      this.container.classList.add('hidden');
    });

    const incLock = (): void => {
      this.blockingOverlayCount += 1;
    };
    const decLock = (): void => {
      this.blockingOverlayCount = Math.max(0, this.blockingOverlayCount - 1);
    };
    gameBus.on('dialogue:open', incLock);
    gameBus.on('dialogue:close', decLock);
    gameBus.on('activity:open', incLock);
    gameBus.on('activity:close', decLock);
    gameBus.on('event:open', incLock);
    gameBus.on('event:close', decLock);
    gameBus.on('disaster:open', incLock);
    gameBus.on('disaster:close', decLock);
    gameBus.on('faculty-bomb:open', incLock);
    gameBus.on('faculty-bomb:close', decLock);
    gameBus.on('ui:open-settings', incLock);
    gameBus.on('ui:close-settings', decLock);
    gameBus.on('phone:open', incLock);
    gameBus.on('phone:close', decLock);

    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyP' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!this.isGameplayVisible || this.blockingOverlayCount > 0) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      gameBus.emit('phone:open', undefined);
    });

    gameBus.on('language:changed', () => {
      this.render();
    });

    gameBus.on('state:changed', () => {
      this.render();
    });

    gameBus.on('onboarding:changed', (ob) => {
      this.render();
      if (ob.completed) {
        this.cueToastEl.classList.add('hidden');
      } else if (ob.episode !== this.lastShownEpisode) {
        this.lastShownEpisode = ob.episode;
        this.showTemporaryCue();
      }
    });

    gameBus.on('toast:show', (msg) => {
      this.showToast(msg);
    });

    gameBus.on('time:deducted', (payload) => {
      this.timeQueue.push(payload);
      if (!this.timeShowing) {
        this.flushTimeQueue();
      }
    });

    audioManager.onSettingsChange(() => {
      this.renderAudioButton();
    });
  }

  private flushTimeQueue(): void {
    const next = this.timeQueue.shift();
    if (!next) {
      this.timeShowing = false;
      this.timeDeltaEl.classList.add('hidden');
      this.timeDeltaEl.classList.remove('time-delta-major', 'time-delta-leaving');
      return;
    }

    this.timeShowing = true;
    const isMajor = next.deltaMinutes >= 25;
    this.timeDeltaClockEl.textContent = `${next.fromClock} → ${next.toClock}`;
    this.timeDeltaAmountEl.textContent =
      next.deltaMinutes === 1 ? '-1 MINUTE' : `-${next.deltaMinutes} MINUTES`;
    this.timeDeltaReasonEl.textContent = next.label;
    this.timeDeltaReasonEl.classList.toggle('hidden', !next.label);

    this.timeDeltaEl.classList.remove('hidden', 'time-delta-leaving');
    this.timeDeltaEl.classList.toggle('time-delta-major', isMajor);

    const visibleMs = isMajor ? 2100 : 1650;
    if (this.timeDeltaTimer) window.clearTimeout(this.timeDeltaTimer);
    this.timeDeltaTimer = window.setTimeout(() => {
      this.timeDeltaEl.classList.add('time-delta-leaving');
      this.timeDeltaTimer = window.setTimeout(() => {
        this.flushTimeQueue();
      }, 260);
    }, visibleMs);
  }

  private renderAudioButton(): void {
    const t = getLocale(gameState.getLanguage());
    const muted = audioManager.getSettings().muted;
    this.muteBtnEl.textContent = muted ? t.settings.unmuteLabel : t.settings.muteLabel;
  }

  public render(): void {
    const s = gameState.getState();
    const t = getLocale(s.language);

    this.deadlineLabelEl.textContent = t.hud.deadlineLabel;
    this.deadlineValueEl.textContent = formatTimeRemaining(
      s.timeRemaining,
      t.hud.hoursShort,
      t.hud.minsShort
    );
    this.progressLabelEl.textContent = t.hud.progressLabel;
    this.progressValueEl.textContent = `${getOverallProjectCompletion()}%`;

    this.updateMeter(this.hungerMeter, t.hud.hungerLabel, s.player.hunger);
    this.updateMeter(this.energyMeter, t.hud.energyLabel, s.player.energy);

    // Visual urgency & critical survival states
    this.deadlineChipEl.classList.toggle('deadline-critical', s.urgencyStage >= 3);
    this.deadlineChipEl.classList.toggle('deadline-warn', s.urgencyStage === 2);
    this.hungerWrapEl.classList.toggle('meter-critical', s.player.hunger < 25);
    this.energyWrapEl.classList.toggle('meter-critical', s.player.energy < 25);

    this.vignetteEl.classList.toggle('urgency-2', s.urgencyStage === 2);
    this.vignetteEl.classList.toggle('urgency-3', s.urgencyStage >= 3);

    // Progressive reveal during early onboarding, then compact 4-item corner HUD
    const showDeadline = onboarding.isFeatureUnlocked('deadline');
    const showMeters = onboarding.isFeatureUnlocked('meters');
    this.deadlineChipEl.classList.toggle('hidden', !showDeadline);
    this.progressChipEl.classList.toggle('hidden', !showDeadline);
    this.hungerWrapEl.classList.toggle('hidden', !showMeters);
    this.energyWrapEl.classList.toggle('hidden', !showMeters);
    this.cornerPanel.classList.toggle('hidden', !showDeadline && !showMeters);

    this.phoneLabelEl.textContent = s.language === 'hinglish' ? 'Phone (P)' : 'Phone (P)';
    const unread = s.phone.unreadCount;
    this.phoneBadgeEl.textContent = unread > 9 ? '9+' : `${unread}`;
    this.phoneBadgeEl.classList.toggle('hidden', unread <= 0);

    this.menuBtnEl.textContent = t.title.settingsButton;
    this.renderAudioButton();
  }
}
