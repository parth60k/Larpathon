import { getAllLocales, getLocale, type Language } from '../data/locales';
import { gameBus } from '../game/events/GameBus';
import { TitleScene } from '../game/scenes/TitleScene';
import { gameState } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';

export class LanguageSelectorUI {
  private titleOverlay: HTMLDivElement;
  private settingsBackdrop: HTMLDivElement;

  private phaseBadgeEl!: HTMLSpanElement;
  private titleEl!: HTMLHeadingElement;
  private taglineEl!: HTMLParagraphElement;
  private premiseEl!: HTMLParagraphElement;
  private langHeadingEl!: HTMLHeadingElement;
  private langHintEl!: HTMLSpanElement;
  private langGridEl!: HTMLDivElement;
  private startButtonEl!: HTMLButtonElement;
  private controlsSummaryEl!: HTMLSpanElement;

  private settingsTitleEl!: HTMLHeadingElement;
  private settingsNoteEl!: HTMLParagraphElement;
  private settingsLangGridEl!: HTMLDivElement;
  private settingsGuideHeadingEl!: HTMLHeadingElement;
  private settingsGuideControlsEl!: HTMLParagraphElement;
  private settingsGuideLoopEl!: HTMLParagraphElement;
  private settingsOnboardingBtn!: HTMLButtonElement;
  private settingsBackTitleBtn!: HTMLButtonElement;
  private settingsCloseBtn!: HTMLButtonElement;

  private settingsOpen = false;

  constructor(root: HTMLElement) {
    this.titleOverlay = document.createElement('div');
    this.titleOverlay.className = 'title-overlay ui-interactive';
    this.buildTitleDom();

    this.settingsBackdrop = document.createElement('div');
    this.settingsBackdrop.className = 'settings-backdrop ui-interactive hidden';
    this.buildSettingsDom();

    root.appendChild(this.titleOverlay);
    root.appendChild(this.settingsBackdrop);

    this.render();
    this.bindEvents();
  }

  private buildTitleDom(): void {
    const card = document.createElement('section');
    card.className = 'title-card';
    card.setAttribute('aria-label', 'GROUP PROJECT.exe Title and Language Selection');

    const topRow = document.createElement('div');
    topRow.className = 'title-top-row';
    this.phaseBadgeEl = document.createElement('span');
    this.phaseBadgeEl.className = 'phase-pill';
    topRow.appendChild(this.phaseBadgeEl);

    const headerGroup = document.createElement('div');
    this.titleEl = document.createElement('h1');
    this.titleEl.className = 'game-title';
    this.taglineEl = document.createElement('p');
    this.taglineEl.className = 'game-tagline';
    headerGroup.append(this.titleEl, this.taglineEl);

    this.premiseEl = document.createElement('p');
    this.premiseEl.className = 'game-premise';

    const langSection = document.createElement('div');
    langSection.className = 'lang-section';

    const langHeader = document.createElement('div');
    langHeader.className = 'lang-header';
    this.langHeadingEl = document.createElement('h2');
    this.langHeadingEl.className = 'lang-heading';
    this.langHintEl = document.createElement('span');
    this.langHintEl.className = 'lang-hint';
    langHeader.append(this.langHeadingEl, this.langHintEl);

    this.langGridEl = document.createElement('div');
    this.langGridEl.className = 'lang-grid';

    langSection.append(langHeader, this.langGridEl);

    const actions = document.createElement('div');
    actions.className = 'title-actions';

    this.startButtonEl = document.createElement('button');
    this.startButtonEl.type = 'button';
    this.startButtonEl.className = 'btn btn-primary';
    this.startButtonEl.addEventListener('click', () => {
      this.startButtonEl.blur();
      this.hideTitle();
      TitleScene.requestStartBeforeReady();
      gameBus.emit('ui:start-game', undefined);
    });

    this.controlsSummaryEl = document.createElement('span');
    this.controlsSummaryEl.className = 'controls-summary';

    actions.append(this.startButtonEl, this.controlsSummaryEl);

    card.append(topRow, headerGroup, this.premiseEl, langSection, actions);
    this.titleOverlay.appendChild(card);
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

    guideBox.append(
      this.settingsGuideHeadingEl,
      this.settingsGuideControlsEl,
      this.settingsGuideLoopEl,
      this.settingsOnboardingBtn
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

    actions.append(this.settingsBackTitleBtn, this.settingsCloseBtn);
    card.append(
      this.settingsTitleEl,
      this.settingsLangGridEl,
      this.settingsNoteEl,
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

  private bindEvents(): void {
    gameBus.on('scene:title-ready', () => {
      this.closeSettings(false);
      this.showTitle();
    });

    gameBus.on('scene:hostel-ready', () => {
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
      if (event.key === 'Escape' && this.settingsOpen) {
        event.preventDefault();
        this.closeSettings();
      }
    });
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
    if (gameState.getLanguage() === language) {
      return;
    }
    gameState.setLanguage(language);
    gameBus.emit('language:changed', language);
  }

  public render(): void {
    const t = getLocale(gameState.getLanguage());
    this.phaseBadgeEl.textContent = t.title.phaseBadge;
    this.titleEl.textContent = t.title.gameName;
    this.taglineEl.textContent = t.title.tagline;
    this.premiseEl.textContent = t.title.premise;
    this.langHeadingEl.textContent = t.title.languageHeading;
    this.langHintEl.textContent = t.title.languageHint;
    this.startButtonEl.textContent = t.title.startButton;
    this.controlsSummaryEl.textContent = t.title.controlsSummary;

    this.settingsTitleEl.textContent = t.settings.heading;
    this.settingsNoteEl.textContent = t.settings.note;
    this.settingsGuideHeadingEl.textContent = t.settings.guideHeading;
    this.settingsGuideControlsEl.textContent = t.settings.guideControls;
    this.settingsGuideLoopEl.textContent = t.settings.guideLoop;
    this.settingsOnboardingBtn.textContent = onboarding.isComplete()
      ? t.settings.replayOnboardingButton
      : t.settings.skipOnboardingButton;
    this.settingsBackTitleBtn.textContent = t.settings.backToTitleButton;
    this.settingsCloseBtn.textContent = t.settings.closeButton;

    this.populateLanguageCards(this.langGridEl);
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
}
