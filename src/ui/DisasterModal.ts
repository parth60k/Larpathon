import type { DisasterEventDefinition } from '../data/events/disasterEvents';
import type { FacultyBombDefinition } from '../data/events/facultyBombs';
import { audioManager } from '../game/audio/AudioManager';
import { gameBus } from '../game/events/GameBus';
import { resolveDisasterChoice, resolveFacultyBombChoice } from '../game/systems/ChaosSystem';
import { gameState } from '../game/systems/GameState';

type ActivePayload =
  | { kind: 'disaster'; event: DisasterEventDefinition }
  | { kind: 'faculty'; event: FacultyBombDefinition };

export class DisasterModalUI {
  private overlay: HTMLDivElement;
  private card: HTMLDivElement;
  private badgeEl: HTMLDivElement;
  private titleEl: HTMLHeadingElement;
  private descEl: HTMLParagraphElement;
  private quoteEl: HTMLDivElement;
  private choicesEl: HTMLDivElement;
  private active: ActivePayload | null = null;

  constructor(root: HTMLElement) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'disaster-overlay ui-interactive hidden';
    this.overlay.setAttribute('role', 'alertdialog');
    this.overlay.setAttribute('aria-modal', 'true');

    this.card = document.createElement('div');
    this.card.className = 'disaster-card';

    const banner = document.createElement('div');
    banner.className = 'disaster-banner';
    const icon = document.createElement('span');
    icon.className = 'disaster-mark';
    icon.textContent = '!';
    this.badgeEl = document.createElement('div');
    this.badgeEl.className = 'disaster-badge';
    banner.append(icon, this.badgeEl);

    this.titleEl = document.createElement('h2');
    this.titleEl.className = 'disaster-title';

    this.descEl = document.createElement('p');
    this.descEl.className = 'disaster-desc';

    this.quoteEl = document.createElement('div');
    this.quoteEl.className = 'disaster-quote';

    this.choicesEl = document.createElement('div');
    this.choicesEl.className = 'disaster-choices';

    this.card.append(banner, this.titleEl, this.descEl, this.quoteEl, this.choicesEl);
    this.overlay.appendChild(this.card);
    root.appendChild(this.overlay);

    gameBus.on('disaster:open', (ev) => {
      this.active = { kind: 'disaster', event: ev };
      this.overlay.classList.remove('hidden');
      this.render();
    });

    gameBus.on('faculty-bomb:open', (ev) => {
      this.active = { kind: 'faculty', event: ev };
      this.overlay.classList.remove('hidden');
      this.render();
    });

    gameBus.on('language:changed', () => {
      if (this.active) this.render();
    });

    gameBus.on('scene:title-ready', () => this.close(false));
    gameBus.on('scene:ending-ready', () => this.close(false));
  }

  private render(): void {
    if (!this.active) return;
    const lang = gameState.getLanguage();
    this.choicesEl.innerHTML = '';

    if (this.active.kind === 'disaster') {
      const ev = this.active.event;
      this.card.className = 'disaster-card disaster-theme-chaos';
      this.badgeEl.textContent = lang === 'hinglish' ? 'HOSTEL KAAND · ALERT' : 'MAJOR INCIDENT · ALERT';
      this.titleEl.textContent = ev.title[lang];
      this.descEl.textContent = ev.description[lang];
      this.quoteEl.textContent = `"${ev.chatPanic[lang]}"`;
      this.quoteEl.classList.remove('hidden');

      for (const choice of ev.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'disaster-choice-btn';
        btn.dataset.choiceId = choice.id;

        const label = document.createElement('div');
        label.className = 'disaster-choice-label';
        label.textContent = choice.label[lang];

        const meta = document.createElement('div');
        meta.className = 'disaster-choice-meta';
        meta.textContent = choice.timeCost > 0 ? `-${choice.timeCost}m` : lang === 'hinglish' ? '0m (Risk)' : '0m (Risk)';

        btn.append(label, meta);
        btn.addEventListener('click', () => {
          audioManager.playSfx('ui_click');
          resolveDisasterChoice(choice);
          this.close(true);
        });
        this.choicesEl.appendChild(btn);
      }
      return;
    }

    // Faculty Bomb presentation
    const ev = this.active.event;
    this.card.className = 'disaster-card disaster-theme-faculty';
    this.badgeEl.textContent =
      lang === 'hinglish' ? 'FACULTY NOTICE · LAST-MINUTE BOMB' : 'FACULTY ANNOUNCEMENT · URGENT';
    this.titleEl.textContent = ev.title[lang];
    this.descEl.textContent = ev.announcement[lang];
    this.quoteEl.textContent = `"${ev.groupChatPanic[lang]}"`;
    this.quoteEl.classList.remove('hidden');

    for (const choice of ev.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `disaster-choice-btn${choice.acceptsGradePenalty ? ' disaster-choice-risk' : ''}`;
      btn.dataset.choiceId = choice.id;

      const label = document.createElement('div');
      label.className = 'disaster-choice-label';
      label.textContent = choice.label[lang];

      const meta = document.createElement('div');
      meta.className = 'disaster-choice-meta';
      const timeTag = choice.timeCost > 0 ? `-${choice.timeCost}m` : '0m';
      const riskTag = choice.acceptsGradePenalty
        ? lang === 'hinglish'
          ? ' · Grade Risk'
          : ' · Grade Penalty'
        : '';
      meta.textContent = `${timeTag}${riskTag}`;

      btn.append(label, meta);
      btn.addEventListener('click', () => {
        audioManager.playSfx('ui_click');
        resolveFacultyBombChoice(choice);
        this.close(true);
      });
      this.choicesEl.appendChild(btn);
    }
  }

  private close(emitEvent: boolean): void {
    if (!this.active) return;
    const prevKind = this.active.kind;
    this.active = null;
    this.overlay.classList.add('hidden');
    if (emitEvent) {
      if (prevKind === 'disaster') {
        gameBus.emit('disaster:close', undefined);
      } else {
        gameBus.emit('faculty-bomb:close', undefined);
      }
    }
  }
}
