import { getLocale } from '../data/locales';
import { gameBus } from '../game/events/GameBus';
import { gameState } from '../game/systems/GameState';

export class HUDUI {
  private container: HTMLDivElement;
  private locationTextEl!: HTMLSpanElement;
  private talkedLabelEl!: HTMLSpanElement;
  private talkedValueEl!: HTMLSpanElement;
  private placeholderTagEl!: HTMLSpanElement;
  private langBtnEl!: HTMLButtonElement;
  private titleBtnEl!: HTMLButtonElement;
  private bottomHintEl!: HTMLDivElement;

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

    const talkedChip = document.createElement('div');
    talkedChip.className = 'hud-chip';
    this.talkedLabelEl = document.createElement('span');
    this.talkedLabelEl.className = 'hud-label';
    this.talkedValueEl = document.createElement('span');
    talkedChip.append(this.talkedLabelEl, this.talkedValueEl);

    const placeholderChip = document.createElement('div');
    placeholderChip.className = 'hud-chip hud-chip-muted';
    this.placeholderTagEl = document.createElement('span');
    placeholderChip.appendChild(this.placeholderTagEl);

    leftGroup.append(locationChip, talkedChip, placeholderChip);

    const rightGroup = document.createElement('div');
    rightGroup.className = 'hud-group ui-interactive';

    this.langBtnEl = document.createElement('button');
    this.langBtnEl.type = 'button';
    this.langBtnEl.className = 'btn btn-sm';
    this.langBtnEl.addEventListener('click', () => {
      gameBus.emit('ui:open-settings', undefined);
    });

    this.titleBtnEl = document.createElement('button');
    this.titleBtnEl.type = 'button';
    this.titleBtnEl.className = 'btn btn-sm';
    this.titleBtnEl.addEventListener('click', () => {
      gameBus.emit('ui:return-title', undefined);
    });

    rightGroup.append(this.langBtnEl, this.titleBtnEl);
    topBar.append(leftGroup, rightGroup);

    this.bottomHintEl = document.createElement('div');
    this.bottomHintEl.className = 'hud-bottom-hint';

    this.container.append(topBar, this.bottomHintEl);
    root.appendChild(this.container);

    this.render();
    this.bindEvents();
  }

  private bindEvents(): void {
    gameBus.on('scene:hostel-ready', () => {
      this.container.classList.remove('hidden');
      this.render();
    });

    gameBus.on('scene:title-ready', () => {
      this.container.classList.add('hidden');
    });

    gameBus.on('language:changed', () => {
      this.render();
    });

    gameBus.on('dialogue:close', () => {
      this.render();
    });
  }

  public render(): void {
    const t = getLocale(gameState.getLanguage());
    this.locationTextEl.textContent = t.hud.locationHostel;
    this.talkedLabelEl.textContent = t.hud.talkedCounter;
    this.talkedValueEl.textContent = `${gameState.getTalkedTeammateCount()}/3`;
    this.placeholderTagEl.textContent = t.hud.placeholderTag;
    this.langBtnEl.textContent = `${t.hud.languageButton}: ${t.meta.label}`;
    this.titleBtnEl.textContent = t.hud.menuButton;
    this.bottomHintEl.textContent = t.hud.controlsHint;
  }
}
