import { CHARACTERS } from '../data/characters';
import { PHASE1_DIALOGUES, type DialogueBeat } from '../data/dialogue/phase1Dialogue';
import { getLocale, type InteractableId } from '../data/locales';
import { gameBus } from '../game/events/GameBus';
import { gameState } from '../game/systems/GameState';

export class DialoguePanelUI {
  private wrapper: HTMLDivElement;
  private speakerDotEl: HTMLSpanElement;
  private speakerNameEl: HTMLSpanElement;
  private speakerRoleEl: HTMLSpanElement;
  private moodPillEl: HTMLSpanElement;
  private textEl: HTMLParagraphElement;
  private hintEl: HTMLSpanElement;
  private progressEl: HTMLSpanElement;
  private actionBtnEl: HTMLButtonElement;

  private activeId: InteractableId | null = null;
  private beats: DialogueBeat[] = [];
  private beatIndex = 0;
  private openedAt = 0;

  constructor(root: HTMLElement) {
    this.wrapper = document.createElement('div');
    this.wrapper.className = 'dialogue-wrapper ui-interactive hidden';

    const box = document.createElement('section');
    box.className = 'dialogue-box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');

    const header = document.createElement('div');
    header.className = 'dialogue-header';

    const speakerCluster = document.createElement('div');
    speakerCluster.className = 'speaker-cluster';

    this.speakerDotEl = document.createElement('span');
    this.speakerDotEl.className = 'speaker-dot';

    const nameStack = document.createElement('div');
    this.speakerNameEl = document.createElement('span');
    this.speakerNameEl.className = 'speaker-name';
    this.speakerRoleEl = document.createElement('span');
    this.speakerRoleEl.className = 'speaker-role';
    this.speakerRoleEl.style.marginLeft = '8px';
    nameStack.append(this.speakerNameEl, this.speakerRoleEl);

    speakerCluster.append(this.speakerDotEl, nameStack);

    this.moodPillEl = document.createElement('span');
    this.moodPillEl.className = 'mood-pill';

    header.append(speakerCluster, this.moodPillEl);

    this.textEl = document.createElement('p');
    this.textEl.className = 'dialogue-text';

    const footer = document.createElement('div');
    footer.className = 'dialogue-footer';

    this.hintEl = document.createElement('span');
    this.hintEl.className = 'dialogue-hint';

    const rightFooter = document.createElement('div');
    rightFooter.style.display = 'flex';
    rightFooter.style.alignItems = 'center';
    rightFooter.style.gap = '12px';

    this.progressEl = document.createElement('span');
    this.progressEl.className = 'dialogue-progress';

    this.actionBtnEl = document.createElement('button');
    this.actionBtnEl.type = 'button';
    this.actionBtnEl.className = 'btn btn-primary btn-sm';
    this.actionBtnEl.addEventListener('click', () => {
      this.advance();
    });

    rightFooter.append(this.progressEl, this.actionBtnEl);
    footer.append(this.hintEl, rightFooter);

    box.append(header, this.textEl, footer);
    this.wrapper.appendChild(box);
    root.appendChild(this.wrapper);

    this.bindEvents();
  }

  private bindEvents(): void {
    gameBus.on('dialogue:open', (id) => {
      this.open(id);
    });

    gameBus.on('language:changed', () => {
      if (this.activeId) {
        this.render();
      }
    });

    gameBus.on('scene:title-ready', () => {
      this.close(false);
    });

    window.addEventListener('keydown', (event) => {
      if (!this.activeId || event.repeat) return;
      if (performance.now() - this.openedAt < 120) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      } else if (event.key === 'e' || event.key === 'E' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        this.advance();
      }
    });
  }

  public open(id: InteractableId): void {
    const pack = PHASE1_DIALOGUES[id];
    if (!pack || pack.beats.length === 0) return;

    this.activeId = id;
    this.beats = pack.beats;
    this.beatIndex = 0;
    this.openedAt = performance.now();
    gameState.markTalkedTo(id);

    this.wrapper.classList.remove('hidden');
    this.render();
  }

  public advance(): void {
    if (!this.activeId) return;
    if (this.beatIndex + 1 < this.beats.length) {
      this.beatIndex += 1;
      this.render();
    } else {
      this.close();
    }
  }

  public close(emitEvent = true): void {
    if (!this.activeId) return;
    this.activeId = null;
    this.beats = [];
    this.beatIndex = 0;
    this.wrapper.classList.add('hidden');
    if (emitEvent) {
      gameBus.emit('dialogue:close', undefined);
    }
  }

  private render(): void {
    const beat = this.beats[this.beatIndex];
    if (!beat) return;

    const lang = gameState.getLanguage();
    const t = getLocale(lang);
    const charMeta = t.characters[beat.speakerId];
    const charDef = CHARACTERS[beat.speakerId];

    this.speakerDotEl.style.backgroundColor = charDef.accentColor;
    this.speakerNameEl.textContent = charMeta.name;
    this.speakerRoleEl.textContent = `· ${charMeta.role}`;
    this.moodPillEl.textContent = t.dialogue.moodLabels[beat.mood];

    // Render dialogue strictly as plain text (never HTML)
    this.textEl.textContent = beat.text[lang];
    this.hintEl.textContent = t.dialogue.hint;
    this.progressEl.textContent = `${this.beatIndex + 1} / ${this.beats.length}`;

    const isLast = this.beatIndex + 1 >= this.beats.length;
    this.actionBtnEl.textContent = isLast ? t.dialogue.closeButton : t.dialogue.nextButton;
  }
}
