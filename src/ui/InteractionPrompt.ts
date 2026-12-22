import { getLocale, type InteractableId } from '../data/locales';
import { gameBus, type ActivePromptPayload } from '../game/events/GameBus';
import { gameState } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';

export class InteractionPromptUI {
  private button: HTMLButtonElement;
  private keyEl: HTMLSpanElement;
  private textEl: HTMLSpanElement;
  private activePrompt: ActivePromptPayload | null = null;
  private suppressed = false;

  constructor(root: HTMLElement) {
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'interaction-prompt ui-interactive hidden';

    this.keyEl = document.createElement('span');
    this.keyEl.className = 'prompt-key';

    this.textEl = document.createElement('span');
    this.textEl.className = 'prompt-text';

    this.button.append(this.keyEl, this.textEl);
    this.button.addEventListener('click', () => {
      if (this.activePrompt && !this.suppressed) {
        const id = this.activePrompt.id;
        const t = getLocale(gameState.getLanguage());
        if (id === 'return_hostel') {
          gameBus.emit('location:travel', 'hostel');
        } else if (id === 'door') {
          if (!onboarding.isFeatureUnlocked('travel')) {
            gameBus.emit('toast:show', t.onboarding.lockedTravelToast);
          } else {
            gameBus.emit('activity:open', 'travel');
          }
        } else if ((id === 'bed' || id === 'phone') && !onboarding.isFeatureUnlocked('breaks')) {
          gameBus.emit('toast:show', t.onboarding.lockedBreakToast);
        } else if (
          id === 'laptop' ||
          id === 'bed' ||
          id === 'phone' ||
          id === 'mess_counter' ||
          id === 'chai_counter' ||
          id === 'terrace_bench'
        ) {
          gameBus.emit('activity:open', id);
        } else {
          gameBus.emit('dialogue:open', id);
        }
      }
    });

    root.appendChild(this.button);
    this.bindEvents();
  }

  private bindEvents(): void {
    gameBus.on('interaction:prompt', (payload) => {
      this.activePrompt = payload;
      this.render();
    });

    gameBus.on('dialogue:open', () => {
      this.suppressed = true;
      this.render();
    });

    gameBus.on('dialogue:close', () => {
      this.suppressed = false;
      this.render();
    });

    gameBus.on('activity:open', () => {
      this.suppressed = true;
      this.render();
    });

    gameBus.on('activity:close', () => {
      this.suppressed = false;
      this.render();
    });

    gameBus.on('event:open', () => {
      this.suppressed = true;
      this.render();
    });

    gameBus.on('event:close', () => {
      this.suppressed = false;
      this.render();
    });

    gameBus.on('ui:open-settings', () => {
      this.suppressed = true;
      this.render();
    });

    gameBus.on('ui:close-settings', () => {
      this.suppressed = false;
      this.render();
    });

    gameBus.on('scene:title-ready', () => {
      this.activePrompt = null;
      this.suppressed = false;
      this.render();
    });

    gameBus.on('scene:ending-ready', () => {
      this.activePrompt = null;
      this.suppressed = true;
      this.render();
    });

    gameBus.on('language:changed', () => {
      this.render();
    });
  }

  private resolveTargetName(id: InteractableId): string {
    const t = getLocale(gameState.getLanguage());
    if (id === 'gamer' || id === 'loverboy' || id === 'vibeManager') {
      return t.characters[id].name;
    }
    return t.objects[id];
  }

  private render(): void {
    if (!this.activePrompt || this.suppressed) {
      this.button.classList.add('hidden');
      return;
    }
    const t = getLocale(gameState.getLanguage());
    const verb =
      this.activePrompt.kind === 'npc' ? t.interaction.talkTo : t.interaction.checkObject;
    this.keyEl.textContent = t.interaction.promptPrefix;
    this.textEl.textContent = `${verb} ${this.resolveTargetName(this.activePrompt.id)}`;
    this.button.classList.remove('hidden');
  }
}
