import { getAllLocales, getLocale, type Language } from '../data/locales';
import { audioManager } from '../game/audio/AudioManager';
import { gameBus } from '../game/events/GameBus';
import { TitleScene } from '../game/scenes/TitleScene';
import { gameState } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';

export class LanguageSelectorUI {
  private titleOverlay: HTMLDivElement;
  private settingsBackdrop: HTMLDivElement;
  private creditsBackdrop: HTMLDivElement;

  private phaseBadgeEl!: HTMLSpanElement;
  private titleEl!: HTMLHeadingElement;
  private taglineEl!: HTMLParagraphElement;
  private premiseEl!: HTMLParagraphElement;
  private newGameBtnEl!: HTMLButtonElement;
  private continueBtnEl!: HTMLButtonElement;
  private titleSettingsBtnEl!: HTMLButtonElement;
  private creditsBtnEl!: HTMLButtonElement;
  private titleLangSwitchEl!: HTMLDivElement;

  private settingsTitleEl!: HTMLHeadingElement;
  private settingsNoteEl!: HTMLParagraphElement;
  private settingsLangGridEl!: HTMLDivElement;
  private settingsGuideHeadingEl!: HTMLHeadingElement;
  private settingsGuideControlsEl!: HTMLParagraphElement;
  private settingsGuideLoopEl!: HTMLParagraphElement;
  private settingsReplayIntroBtn!: HTMLButtonElement;
  private settingsOnboardingBtn!: HTMLButtonElement;
  private audioHeadingEl!: HTMLHeadingElement;
  private masterLabelEl!: HTMLLabelElement;
  private musicLabelEl!: HTMLLabelElement;
  private sfxLabelEl!: HTMLLabelElement;
  private masterSlider!: HTMLInputElement;
  private musicSlider!: HTMLInputElement;
  private sfxSlider!: HTMLInputElement;
  private muteToggleBtn!: HTMLButtonElement;
  private settingsBackTitleBtn!: HTMLButtonElement;
  private settingsCloseBtn!: HTMLButtonElement;

  private creditsTitleEl!: HTMLHeadingElement;
  private creditsBodyEl!: HTMLParagraphElement;
  private creditsCloseBtn!: HTMLButtonElement;

  private settingsOpen = false;
  private creditsOpen = false;

  constructor(root: HTMLElement) {
    this.titleOverlay = document.createElement('div');
    this.titleOverlay.className = 'title-editorial ui-interactive';
    this.buildTitleDom();

    this.settingsBackdrop = document.createElement('div');
    this.settingsBackdrop.className = 'settings-backdrop ui-interactive hidden';
    this.buildSettingsDom();

    this.creditsBackdrop = document.createElement('div');
    this.creditsBackdrop.className = 'settings-backdrop ui-interactive hidden';
    this.buildCreditsDom();

    root.append(this.titleOverlay, this.settingsBackdrop, this.creditsBackdrop);

    this.render();
    this.bindEvents();
  }

  private buildTitleDom(): void {
    const column = document.createElement('section');
    column.className = 'title-editorial-col';
    column.setAttribute('aria-label', 'GROUP PROJECT.exe Main Menu');

    const topMeta = document.createElement('div');
    topMeta.className = 'editorial-meta-row';

    this.phaseBadgeEl = document.createElement('span');
    this.phaseBadgeEl.className = 'editorial-kicker';

    this.titleLangSwitchEl = document.createElement('div');
    this.titleLangSwitchEl.className = 'lang-pill-switch';

    topMeta.append(this.phaseBadgeEl, this.titleLangSwitchEl);

    const headerGroup = document.createElement('div');
    headerGroup.className = 'editorial-title-block';
    this.titleEl = document.createElement('h1');
    this.titleEl.className = 'editorial-title';
    this.taglineEl = document.createElement('p');
    this.taglineEl.className = 'editorial-tagline';
    headerGroup.append(this.titleEl, this.taglineEl);

    this.premiseEl = document.createElement('p');
    this.premiseEl.className = 'editorial-premise';

    const menu = document.createElement('nav');
    menu.className = 'editorial-menu';

    this.newGameBtnEl = document.createElement('button');
    this.newGameBtnEl.type = 'button';
    this.newGameBtnEl.className = 'menu-item menu-item-primary btn-primary';
    this.newGameBtnEl.addEventListener('click', () => {
      this.newGameBtnEl.blur();
      this.hideTitle();
      gameState.resetRun();
      TitleScene.requestStartBeforeReady('new');
      gameBus.emit('ui:new-game', undefined);
    });

    this.continueBtnEl = document.createElement('button');
    this.continueBtnEl.type = 'button';
    this.continueBtnEl.className = 'menu-item';
    this.continueBtnEl.addEventListener('click', () => {
      if (this.continueBtnEl.disabled) return;
      this.continueBtnEl.blur();
      this.hideTitle();
      TitleScene.requestStartBeforeReady('continue');
      gameBus.emit('ui:continue-game', undefined);
    });

    this.titleSettingsBtnEl = document.createElement('button');
    this.titleSettingsBtnEl.type = 'button';
    this.titleSettingsBtnEl.className = 'menu-item';
    this.titleSettingsBtnEl.addEventListener('click', () => {
      this.titleSettingsBtnEl.blur();
      this.openSettings();
    });

    this.creditsBtnEl = document.createElement('button');
    this.creditsBtnEl.type = 'button';
    this.creditsBtnEl.className = 'menu-item';
    this.creditsBtnEl.addEventListener('click', () => {
      this.creditsBtnEl.blur();
      this.openCredits();
    });

    menu.append(
      this.newGameBtnEl,
      this.continueBtnEl,
      this.titleSettingsBtnEl,
      this.creditsBtnEl
    );

    column.append(topMeta, headerGroup, this.premiseEl, menu);
    this.titleOverlay.appendChild(column);
  }

  private buildSettingsDom(): void {
    const card = document.createElement('section');
    card.className = 'settings-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');

    this.settingsTitleEl = document.createElement('h2');
    this.settingsTitleEl.className = 'settings-title';

    this.settingsLangGridEl = document.createElement('div');
    this.settingsLangGridEl.className = 'lang-grid';

    this.settingsNoteEl = document.createElement('p');
    this.settingsNoteEl.className = 'settings-note';

    const guideBox = document.createElement('div');
    guideBox.className = 'settings-guide';
    this.settingsGuideHeadingEl = document.createElement('h3');
    this.settingsGuideHeadingEl.className = 'settings-guide-heading';
    this.settingsGuideControlsEl = document.createElement('p');
    this.settingsGuideControlsEl.className = 'settings-guide-text';
    this.settingsGuideLoopEl = document.createElement('p');
    this.settingsGuideLoopEl.className = 'settings-guide-text';

    const guideButtons = document.createElement('div');
    guideButtons.className = 'settings-guide-actions';

    this.settingsReplayIntroBtn = document.createElement('button');
    this.settingsReplayIntroBtn.type = 'button';
    this.settingsReplayIntroBtn.className = 'btn btn-sm';
    this.settingsReplayIntroBtn.addEventListener('click', () => {
      this.settingsReplayIntroBtn.blur();
      this.closeSettings(false);
      this.hideTitle();
      gameBus.emit('ui:replay-intro', undefined);
    });

    this.settingsOnboardingBtn = document.createElement('button');
    this.settingsOnboardingBtn.type = 'button';
    this.settingsOnboardingBtn.className = 'btn btn-sm';
    this.settingsOnboardingBtn.addEventListener('click', () => {
      this.settingsOnboardingBtn.blur();
      if (onboarding.isComplete()) {
        onboarding.restart();
      } else {
        onboarding.skip();
      }
      this.render();
    });

    guideButtons.append(this.settingsReplayIntroBtn, this.settingsOnboardingBtn);
    guideBox.append(
      this.settingsGuideHeadingEl,
      this.settingsGuideControlsEl,
      this.settingsGuideLoopEl,
      guideButtons
    );

    const actions = document.createElement('div');
    actions.className = 'settings-actions';

    this.settingsBackTitleBtn = document.createElement('button');
    this.settingsBackTitleBtn.type = 'button';
    this.settingsBackTitleBtn.className = 'btn';
    this.settingsBackTitleBtn.addEventListener('click', () => {
      this.closeSettings();
      gameBus.emit('ui:return-title', undefined);
    });

    this.settingsCloseBtn = document.createElement('button');
    this.settingsCloseBtn.type = 'button';
    this.settingsCloseBtn.className = 'btn btn-primary';
    this.settingsCloseBtn.addEventListener('click', () => {
      this.closeSettings();
    });

    const audioBox = document.createElement('div');
    audioBox.className = 'settings-guide';
    this.audioHeadingEl = document.createElement('h3');
    this.audioHeadingEl.className = 'settings-guide-heading';

    const makeSliderRow = (
      initial: number,
      onChange: (val: number) => void
    ): { row: HTMLDivElement; label: HTMLLabelElement; input: HTMLInputElement } => {
      const row = document.createElement('div');
      row.className = 'audio-slider-row';
      const label = document.createElement('label');
      label.className = 'audio-slider-label';
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '100';
      input.value = String(Math.round(initial * 100));
      input.className = 'audio-slider';
      input.addEventListener('input', () => {
        onChange(Number(input.value) / 100);
      });
      row.append(label, input);
      return { row, label, input };
    };

    const audioInit = audioManager.getSettings();
    const masterRow = makeSliderRow(audioInit.masterVolume, (v) =>
      audioManager.setSettings({ masterVolume: v })
    );
    this.masterLabelEl = masterRow.label;
    this.masterSlider = masterRow.input;

    const musicRow = makeSliderRow(audioInit.musicVolume, (v) =>
      audioManager.setSettings({ musicVolume: v })
    );
    this.musicLabelEl = musicRow.label;
    this.musicSlider = musicRow.input;

    const sfxRow = makeSliderRow(audioInit.sfxVolume, (v) =>
      audioManager.setSettings({ sfxVolume: v })
    );
    this.sfxLabelEl = sfxRow.label;
    this.sfxSlider = sfxRow.input;

    this.muteToggleBtn = document.createElement('button');
    this.muteToggleBtn.type = 'button';
    this.muteToggleBtn.className = 'btn btn-sm';
    this.muteToggleBtn.addEventListener('click', () => {
      audioManager.toggleMute();
      this.render();
    });

    audioBox.append(
      this.audioHeadingEl,
      masterRow.row,
      musicRow.row,
      sfxRow.row,
      this.muteToggleBtn
    );

    actions.append(this.settingsBackTitleBtn, this.settingsCloseBtn);
    card.append(
      this.settingsTitleEl,
      this.settingsLangGridEl,
      this.settingsNoteEl,
      audioBox,
      guideBox,
      actions
    );
    this.settingsBackdrop.appendChild(card);

    this.settingsBackdrop.addEventListener('click', (event) => {
      if (event.target === this.settingsBackdrop) {
        this.closeSettings();
      }
    });
  }

  private buildCreditsDom(): void {
    const card = document.createElement('section');
    card.className = 'settings-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');

    this.creditsTitleEl = document.createElement('h2');
    this.creditsTitleEl.className = 'settings-title';

    this.creditsBodyEl = document.createElement('p');
    this.creditsBodyEl.className = 'settings-note';

    this.creditsCloseBtn = document.createElement('button');
    this.creditsCloseBtn.type = 'button';
    this.creditsCloseBtn.className = 'btn btn-primary';
    this.creditsCloseBtn.addEventListener('click', () => {
      this.closeCredits();
    });

    card.append(this.creditsTitleEl, this.creditsBodyEl, this.creditsCloseBtn);
    this.creditsBackdrop.appendChild(card);

    this.creditsBackdrop.addEventListener('click', (event) => {
      if (event.target === this.creditsBackdrop) {
        this.closeCredits();
      }
    });
  }

  private bindEvents(): void {
    gameBus.on('scene:title-ready', () => {
      this.closeSettings(false);
      this.closeCredits();
      this.render();
      this.showTitle();
    });

    gameBus.on('scene:hostel-ready', () => {
      this.hideTitle();
    });

    gameBus.on('scene:location-ready', () => {
      this.hideTitle();
    });

    gameBus.on('scene:ending-ready', () => {
      this.hideTitle();
    });

    gameBus.on('ui:open-settings', () => {
      this.openSettings();
    });

    gameBus.on('language:changed', () => {
      this.render();
    });

    gameBus.on('onboarding:changed', () => {
      this.render();
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (this.creditsOpen) {
          event.preventDefault();
          this.closeCredits();
        } else if (this.settingsOpen) {
          event.preventDefault();
          this.closeSettings();
        }
      }
    });
  }

  private populateCompactLangSwitch(): void {
    this.titleLangSwitchEl.replaceChildren();
    const current = gameState.getLanguage();
    for (const loc of getAllLocales()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lang-switch-btn${loc.meta.code === current ? ' active' : ''}`;
      btn.dataset.lang = loc.meta.code;
      btn.setAttribute('aria-pressed', String(loc.meta.code === current));
      btn.textContent = loc.meta.label;
      btn.addEventListener('click', () => {
        this.selectLanguage(loc.meta.code);
      });
      this.titleLangSwitchEl.appendChild(btn);
    }
  }

  private populateLanguageCards(container: HTMLDivElement): void {
    container.replaceChildren();
    const currentLang = gameState.getLanguage();
    for (const loc of getAllLocales()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lang-option${loc.meta.code === currentLang ? ' selected' : ''}`;
      btn.dataset.lang = loc.meta.code;
      btn.setAttribute('aria-pressed', String(loc.meta.code === currentLang));

      const top = document.createElement('div');
      top.className = 'lang-option-top';

      const name = document.createElement('span');
      name.className = 'lang-option-name';
      name.textContent = loc.meta.label;

      const badge = document.createElement('span');
      badge.className = 'lang-badge';
      badge.textContent = loc.meta.badge;

      top.append(name, badge);

      const preview = document.createElement('p');
      preview.className = 'lang-preview';
      preview.textContent = loc.meta.previewLine;

      btn.append(top, preview);
      btn.addEventListener('click', () => {
        this.selectLanguage(loc.meta.code);
      });

      container.appendChild(btn);
    }
  }

  private selectLanguage(language: Language): void {
    if (gameState.getLanguage() === language) return;
    gameState.setLanguage(language);
    gameBus.emit('language:changed', language);
  }

  public render(): void {
    const t = getLocale(gameState.getLanguage());
    this.phaseBadgeEl.textContent = t.title.phaseBadge;
    this.titleEl.textContent = t.title.gameName;
    this.taglineEl.textContent = t.title.tagline;
    this.premiseEl.textContent = t.title.premise;

    this.newGameBtnEl.textContent = t.title.newGameButton;
    this.continueBtnEl.textContent = t.title.continueButton;
    this.continueBtnEl.disabled = !gameState.canContinue();
    this.titleSettingsBtnEl.textContent = t.title.settingsButton;
    this.creditsBtnEl.textContent = t.title.creditsButton;

    this.settingsTitleEl.textContent = t.settings.heading;
    this.settingsNoteEl.textContent = t.settings.note;
    this.settingsGuideHeadingEl.textContent = t.settings.guideHeading;
    this.settingsGuideControlsEl.textContent = t.settings.guideControls;
    this.settingsGuideLoopEl.textContent = t.settings.guideLoop;
    this.settingsReplayIntroBtn.textContent = t.settings.replayIntroButton;
    this.settingsOnboardingBtn.textContent = onboarding.isComplete()
      ? t.settings.replayOnboardingButton
      : t.settings.skipOnboardingButton;

    const audio = audioManager.getSettings();
    this.audioHeadingEl.textContent = t.settings.audioHeading;
    this.masterLabelEl.textContent = t.settings.masterVolumeLabel;
    this.musicLabelEl.textContent = t.settings.musicVolumeLabel;
    this.sfxLabelEl.textContent = t.settings.sfxVolumeLabel;
    this.masterSlider.value = String(Math.round(audio.masterVolume * 100));
    this.musicSlider.value = String(Math.round(audio.musicVolume * 100));
    this.sfxSlider.value = String(Math.round(audio.sfxVolume * 100));
    this.muteToggleBtn.textContent = audio.muted ? t.settings.unmuteLabel : t.settings.muteLabel;
    this.settingsBackTitleBtn.textContent = t.settings.backToTitleButton;
    this.settingsCloseBtn.textContent = t.settings.closeButton;

    this.creditsTitleEl.textContent = t.title.creditsHeading;
    this.creditsBodyEl.textContent = t.title.creditsBody;
    this.creditsCloseBtn.textContent = t.activities.closeButton;

    this.populateCompactLangSwitch();
    this.populateLanguageCards(this.settingsLangGridEl);
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
  }

  public hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
  }

  public openSettings(): void {
    this.settingsOpen = true;
    this.render();
    this.settingsBackdrop.classList.remove('hidden');
  }

  public closeSettings(emitEvent = true): void {
    if (!this.settingsOpen) return;
    this.settingsOpen = false;
    this.settingsBackdrop.classList.add('hidden');
    if (emitEvent) {
      gameBus.emit('ui:close-settings', undefined);
    }
  }

  private openCredits(): void {
    this.creditsOpen = true;
    this.creditsBackdrop.classList.remove('hidden');
  }

  private closeCredits(): void {
    if (!this.creditsOpen) return;
    this.creditsOpen = false;
    this.creditsBackdrop.classList.add('hidden');
  }
}
