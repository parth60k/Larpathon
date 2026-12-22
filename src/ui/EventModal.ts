import type { RandomEventChoice, RandomEventDefinition } from '../data/events/randomEvents';
import { getLocale } from '../data/locales';
import { gameBus } from '../game/events/GameBus';
import { resolveRandomEventChoice } from '../game/systems/EventSystem';
import { gameState } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';

export class EventModalUI {
  private backdrop: HTMLDivElement;
  private badgeEl: HTMLSpanElement;
  private titleEl: HTMLHeadingElement;
  private descEl: HTMLParagraphElement;
  private choicesEl: HTMLDivElement;
  private activeEvent: RandomEventDefinition | null = null;

  constructor(root: HTMLElement) {
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'modal-backdrop ui-interactive hidden';

    const card = document.createElement('section');
    card.className = 'event-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');

    this.badgeEl = document.createElement('span');
    this.badgeEl.className = 'phase-pill event-pill';

    this.titleEl = document.createElement('h2');
    this.titleEl.className = 'activity-title';

    this.descEl = document.createElement('p');
    this.descEl.className = 'event-desc';

    this.choicesEl = document.createElement('div');
    this.choicesEl.className = 'event-choices';

    card.append(this.badgeEl, this.titleEl, this.descEl, this.choicesEl);
    this.backdrop.appendChild(card);
    root.appendChild(this.backdrop);

    this.bindEvents();
  }

  private bindEvents(): void {
    gameBus.on('event:open', (ev) => {
      this.activeEvent = ev;
      this.backdrop.classList.remove('hidden');
      this.render();
    });

    gameBus.on('language:changed', () => {
      if (this.activeEvent) {
        this.render();
      }
    });

    gameBus.on('scene:title-ready', () => {
      this.close(false);
    });

    gameBus.on('scene:ending-ready', () => {
      this.close(false);
    });
  }

  private pickChoice(choice: RandomEventChoice): void {
    const lang = gameState.getLanguage();
    resolveRandomEventChoice(choice);
    onboarding.recordEventResolved();
    gameBus.emit('toast:show', choice.outcomeText[lang]);
    this.close(true);
  }

  private close(emitEvent = true): void {
    if (!this.activeEvent) return;
    this.activeEvent = null;
    this.backdrop.classList.add('hidden');
    if (emitEvent) {
      gameBus.emit('event:close', undefined);
    }
  }

  private render(): void {
    if (!this.activeEvent) return;
    const lang = gameState.getLanguage();
    const t = getLocale(lang);

    this.badgeEl.textContent = t.activities.eventBadge;
    this.titleEl.textContent = this.activeEvent.title[lang];
    this.descEl.textContent = this.activeEvent.description[lang];

    this.choicesEl.replaceChildren();
    for (const choice of this.activeEvent.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-choice-card';
      const label = document.createElement('strong');
      label.className = 'action-choice-title';
      label.textContent = choice.label[lang];
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        btn.blur();
        this.pickChoice(choice);
      });
      this.choicesEl.appendChild(btn);
    }
  }
}
