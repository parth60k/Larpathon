import { getLocale } from '../data/locales';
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
  private locationTextEl!: HTMLSpanElement;
  private deadlineChipEl!: HTMLDivElement;
  private progressChipEl!: HTMLDivElement;
  private deadlineLabelEl!: HTMLSpanElement;
  private deadlineValueEl!: HTMLSpanElement;
  private progressLabelEl!: HTMLSpanElement;
  private progressValueEl!: HTMLSpanElement;

  private hungerWrapEl!: HTMLDivElement;
  private energyWrapEl!: HTMLDivElement;
  private focusWrapEl!: HTMLDivElement;
  private moraleWrapEl!: HTMLDivElement;
  private hungerMeter!: MeterRefs;
  private energyMeter!: MeterRefs;
  private focusMeter!: MeterRefs;
  private moraleMeter!: MeterRefs;

  private onboardingBarEl!: HTMLDivElement;
  private onboardingTagEl!: HTMLSpanElement;
  private onboardingCueEl!: HTMLSpanElement;
  private onboardingSkipBtn!: HTMLButtonElement;

  private langBtnEl!: HTMLButtonElement;
  private titleBtnEl!: HTMLButtonElement;
  private bottomHintEl!: HTMLDivElement;
  private toastEl!: HTMLDivElement;
  private toastTimer?: number;

  constructor(root: HTMLElement) {
    this.container = document.createElement('div');
    this.container.className = 'hidden';

    const topBar = document.createElement('header');
    topBar.className = 'hud-bar';

    const leftGroup = document.createElement('div');
    leftGroup.className = 'hud-group';

    const locationChip = document.createElement('div');
    locationChip.className = 'hud-chip hud-chip-accent';
    this.locationTextEl = document.createElement('span');
    locationChip.appendChild(this.locationTextEl);

    const deadlineChip = document.createElement('div');
    deadlineChip.className = 'hud-chip';
    this.deadlineChipEl = deadlineChip;
    this.deadlineLabelEl = document.createElement('span');
    this.deadlineLabelEl.className = 'hud-label';
    this.deadlineValueEl = document.createElement('span');
    this.deadlineValueEl.className = 'hud-mono';
    deadlineChip.append(this.deadlineLabelEl, this.deadlineValueEl);

    const progressChip = document.createElement('div');
    progressChip.className = 'hud-chip';
    this.progressChipEl = progressChip;
    this.progressLabelEl = document.createElement('span');
    this.progressLabelEl.className = 'hud-label';
    this.progressValueEl = document.createElement('span');
    this.progressValueEl.className = 'hud-mono';
    progressChip.append(this.progressLabelEl, this.progressValueEl);

    leftGroup.append(locationChip, deadlineChip, progressChip);

    const metersGroup = document.createElement('div');
    metersGroup.className = 'hud-meters';

    const hunger = this.createMeterPill('hunger');
    this.hungerWrapEl = hunger.el;
    this.hungerMeter = hunger.refs;
    const energy = this.createMeterPill('energy');
    this.energyWrapEl = energy.el;
    this.energyMeter = energy.refs;
    const focus = this.createMeterPill('focus');
    this.focusWrapEl = focus.el;
    this.focusMeter = focus.refs;
    const morale = this.createMeterPill('morale');
    this.moraleWrapEl = morale.el;
    this.moraleMeter = morale.refs;

    metersGroup.append(hunger.el, energy.el, focus.el, morale.el);

    const rightGroup = document.createElement('div');
    rightGroup.className = 'hud-group ui-interactive';

    this.langBtnEl = document.createElement('button');
    this.langBtnEl.type = 'button';
    this.langBtnEl.className = 'btn btn-sm';
    this.langBtnEl.addEventListener('click', () => {
      this.langBtnEl.blur();
      gameBus.emit('ui:open-settings', undefined);
    });

    this.titleBtnEl = document.createElement('button');
    this.titleBtnEl.type = 'button';
    this.titleBtnEl.className = 'btn btn-sm';
    this.titleBtnEl.addEventListener('click', () => {
      this.titleBtnEl.blur();
      gameBus.emit('ui:return-title', undefined);
    });

    rightGroup.append(this.langBtnEl, this.titleBtnEl);
    topBar.append(leftGroup, metersGroup, rightGroup);

    this.bottomHintEl = document.createElement('div');
    this.bottomHintEl.className = 'hud-bottom-hint';

    this.onboardingBarEl = document.createElement('div');
    this.onboardingBarEl.className = 'onboarding-banner ui-interactive hidden';
    this.onboardingTagEl = document.createElement('span');
    this.onboardingTagEl.className = 'onboarding-tag';
    this.onboardingCueEl = document.createElement('span');
    this.onboardingCueEl.className = 'onboarding-cue';
    this.onboardingSkipBtn = document.createElement('button');
    this.onboardingSkipBtn.type = 'button';
    this.onboardingSkipBtn.className = 'onboarding-skip';
    this.onboardingSkipBtn.addEventListener('click', () => {
      this.onboardingSkipBtn.blur();
      onboarding.skip();
      const loc = getLocale(gameState.getLanguage());
      gameBus.emit('toast:show', loc.onboarding.completedToast);
    });
    this.onboardingBarEl.append(
      this.onboardingTagEl,
      this.onboardingCueEl,
      this.onboardingSkipBtn
    );

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'hud-toast hidden';
    this.toastEl.setAttribute('aria-live', 'polite');

    this.container.append(topBar, this.onboardingBarEl, this.bottomHintEl, this.toastEl);
    root.appendChild(this.container);

    this.render();
    this.bindEvents();
  }

  private createMeterPill(kind: string): { el: HTMLDivElement; refs: MeterRefs } {
    const el = document.createElement('div');
    el.className = `meter-pill meter-${kind}`;

    const top = document.createElement('div');
    top.className = 'meter-top';
    const labelEl = document.createElement('span');
    labelEl.className = 'meter-label';
    const valueEl = document.createElement('span');
    valueEl.className = 'meter-val';
    top.append(labelEl, valueEl);

    const track = document.createElement('div');
    track.className = 'meter-track';
    const fillEl = document.createElement('div');
    fillEl.className = 'meter-fill';
    track.appendChild(fillEl);

    el.append(top, track);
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
    if (this.toastTimer) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 3400);
  }

  private bindEvents(): void {
    gameBus.on('scene:hostel-ready', () => {
      this.container.classList.remove('hidden');
      this.render();
    });

    gameBus.on('scene:location-ready', () => {
      this.container.classList.remove('hidden');
      this.render();
    });

    gameBus.on('scene:title-ready', () => {
      this.container.classList.add('hidden');
    });

    gameBus.on('language:changed', () => {
      this.render();
    });

    gameBus.on('state:changed', () => {
      this.render();
    });

    gameBus.on('onboarding:changed', () => {
      this.render();
    });

    gameBus.on('dialogue:close', () => {
      this.render();
    });

    gameBus.on('toast:show', (msg) => {
      this.showToast(msg);
    });
  }

  public render(): void {
    const s = gameState.getState();
    const t = getLocale(s.language);

    const locLabel =
      s.currentLocation === 'mess'
        ? t.hud.locationMess
        : s.currentLocation === 'chai'
          ? t.hud.locationChai
          : s.currentLocation === 'terrace'
            ? t.hud.locationTerrace
            : t.hud.locationHostel;
    this.locationTextEl.textContent = locLabel;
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
    this.updateMeter(this.focusMeter, t.hud.focusLabel, s.player.focus);
    this.updateMeter(this.moraleMeter, t.hud.moraleLabel, s.team.morale);

    // Progressive HUD reveal during story onboarding
    const showDeadline = onboarding.isFeatureUnlocked('deadline');
    const showMorale = onboarding.isFeatureUnlocked('choices');
    const showMeters = onboarding.isFeatureUnlocked('meters');
    this.deadlineChipEl.classList.toggle('hidden', !showDeadline);
    this.progressChipEl.classList.toggle('hidden', !showDeadline);
    this.moraleWrapEl.classList.toggle('hidden', !showMorale);
    this.hungerWrapEl.classList.toggle('hidden', !showMeters);
    this.energyWrapEl.classList.toggle('hidden', !showMeters);
    this.focusWrapEl.classList.toggle('hidden', !showMeters);

    const ob = onboarding.getState();
    if (ob.completed) {
      this.onboardingBarEl.classList.add('hidden');
    } else {
      const epMeta = t.onboarding.episodes[ob.episode];
      this.onboardingTagEl.textContent = `${t.onboarding.episodePrefix} ${ob.episode}/6`;
      this.onboardingCueEl.textContent = `${epMeta.title} — ${epMeta.cue}`;
      this.onboardingSkipBtn.textContent = t.onboarding.skipButton;
      this.onboardingBarEl.classList.remove('hidden');
    }

    this.langBtnEl.textContent = `${t.hud.languageButton}: ${t.meta.label}`;
    this.titleBtnEl.textContent = t.hud.menuButton;
    this.bottomHintEl.textContent = t.hud.controlsHint;
  }
}
