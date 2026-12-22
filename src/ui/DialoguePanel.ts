import { CHARACTERS } from '../data/characters';
import { DOOR_TEASER_TEXT, TEAMMATE_DIALOGUES } from '../data/dialogue/phase2Dialogue';
import {
  LOCATION_CONVERSATIONS,
  type LocationConversationChoice
} from '../data/dialogue/phase3Dialogue';
import {
  getLocale,
  type ChoiceStyle,
  type InteractableId,
  type TaskId,
  type TeammateId
} from '../data/locales';
import { TASK_ORDER } from '../data/tasks';
import { gameBus } from '../game/events/GameBus';
import { maybeTriggerRandomEvent } from '../game/systems/EventSystem';
import { gameState } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';
import { adjustTeammateStats, applyStatEffects } from '../game/systems/StatSystem';
import { addTaskProgress, assignTeammateToTask, syncTaskStatuses } from '../game/systems/TaskSystem';
import { advanceTime } from '../game/systems/TimeSystem';

const CHOICE_ORDER: ChoiceStyle[] = ['motivate', 'roast', 'pressure', 'support'];

export class DialoguePanelUI {
  private wrapper: HTMLDivElement;
  private speakerDotEl: HTMLSpanElement;
  private speakerNameEl: HTMLSpanElement;
  private speakerRoleEl: HTMLSpanElement;
  private moodPillEl: HTMLSpanElement;
  private textEl: HTMLParagraphElement;
  private choicesRowEl: HTMLDivElement;
  private assignSectionEl: HTMLDivElement;
  private assignHeadingEl: HTMLSpanElement;
  private assignButtonsEl: HTMLDivElement;
  private hintEl: HTMLSpanElement;
  private closeBtnEl: HTMLButtonElement;

  private activeId: InteractableId | null = null;
  private currentReply: Record<'hinglish' | 'en', string> | null = null;
  private choiceMade = false;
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

    this.choicesRowEl = document.createElement('div');
    this.choicesRowEl.className = 'dialogue-choices';

    this.assignSectionEl = document.createElement('div');
    this.assignSectionEl.className = 'dialogue-assign';
    this.assignHeadingEl = document.createElement('span');
    this.assignHeadingEl.className = 'assign-heading';
    this.assignButtonsEl = document.createElement('div');
    this.assignButtonsEl.className = 'assign-buttons';
    this.assignSectionEl.append(this.assignHeadingEl, this.assignButtonsEl);

    const footer = document.createElement('div');
    footer.className = 'dialogue-footer';

    this.hintEl = document.createElement('span');
    this.hintEl.className = 'dialogue-hint';

    this.closeBtnEl = document.createElement('button');
    this.closeBtnEl.type = 'button';
    this.closeBtnEl.className = 'btn btn-primary btn-sm';
    this.closeBtnEl.addEventListener('click', () => {
      this.closeBtnEl.blur();
      this.close();
    });

    footer.append(this.hintEl, this.closeBtnEl);

    box.append(header, this.textEl, this.choicesRowEl, this.assignSectionEl, footer);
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

    gameBus.on('state:changed', () => {
      if (this.activeId) {
        this.render();
      }
    });

    gameBus.on('scene:title-ready', () => {
      this.close(false);
    });

    gameBus.on('scene:ending-ready', () => {
      this.close(false);
    });

    window.addEventListener('keydown', (event) => {
      if (!this.activeId || event.repeat) return;
      if (performance.now() - this.openedAt < 120) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      } else if (
        (this.choiceMade || this.activeId === 'door') &&
        (event.key === 'e' || event.key === 'E' || event.key === ' ' || event.key === 'Enter')
      ) {
        event.preventDefault();
        this.close();
      }
    });
  }

  private isTeammate(id: InteractableId): id is TeammateId {
    return id === 'gamer' || id === 'loverboy' || id === 'vibeManager';
  }

  private isLocationTalk(
    id: InteractableId
  ): id is 'mess_banter' | 'chai_talk' | 'terrace_talk' {
    return id === 'mess_banter' || id === 'chai_talk' || id === 'terrace_talk';
  }

  private handleLocationChoice(choice: LocationConversationChoice): void {
    if (this.choiceMade) return;
    this.choiceMade = true;
    this.currentReply = choice.reply;
    if (choice.callbackFlag) {
      gameState.addHistoryFlag(choice.callbackFlag);
    }
    applyStatEffects(choice.effects);
    advanceTime(choice.effects.timeCost ?? 15);
    const lang = gameState.getLanguage();
    gameBus.emit('toast:show', choice.label[lang]);
    this.render();
  }

  public open(id: InteractableId): void {
    this.activeId = id;
    this.currentReply = null;
    this.choiceMade = false;
    this.openedAt = performance.now();
    gameState.markTalkedTo(id);
    if (this.isTeammate(id)) {
      onboarding.recordTeammateTalk();
    }
    syncTaskStatuses();

    this.wrapper.classList.remove('hidden');
    this.render();
  }

  public close(emitEvent = true): void {
    if (!this.activeId) return;
    const shouldCheckEvent = this.choiceMade;
    this.activeId = null;
    this.currentReply = null;
    this.choiceMade = false;
    this.wrapper.classList.add('hidden');
    if (emitEvent) {
      gameBus.emit('dialogue:close', undefined);
      if (shouldCheckEvent) {
        maybeTriggerRandomEvent();
      }
    }
  }

  private handleChoice(teammateId: TeammateId, style: ChoiceStyle): void {
    if (this.choiceMade) return;
    const cfg = TEAMMATE_DIALOGUES[teammateId];
    const outcome = cfg.choices[style];

    this.choiceMade = true;
    this.currentReply = outcome.reply;

    applyStatEffects(outcome.effects);
    adjustTeammateStats(teammateId, outcome.teammateEnergyDelta, outcome.teammateTrustDelta);
    onboarding.recordAssignOrChoice();

    const tm = gameState.getState().teammates[teammateId];
    let bonusGained = 0;
    if (tm.assignedTaskId && outcome.bonusProgressOnAssignedTask) {
      bonusGained = addTaskProgress(tm.assignedTaskId, outcome.bonusProgressOnAssignedTask);
    }

    advanceTime(outcome.effects.timeCost ?? 15);

    const lang = gameState.getLanguage();
    const t = getLocale(lang);
    const taskNote =
      bonusGained > 0 && tm.assignedTaskId
        ? ` • ${t.tasks[tm.assignedTaskId].shortTitle} +${bonusGained}%`
        : '';
    gameBus.emit('toast:show', `${t.characters[teammateId].name}: ${t.dialogue.choiceLabels[style]}${taskNote}`);

    this.render();
  }

  private handleAssign(teammateId: TeammateId, taskId: TaskId): void {
    const { fitQuality } = assignTeammateToTask(teammateId, taskId);
    onboarding.recordAssignOrChoice();
    const lang = gameState.getLanguage();
    const t = getLocale(lang);
    const fitNote =
      fitQuality === 'best'
        ? lang === 'hinglish'
          ? ' (Best match!)'
          : ' (Best fit!)'
        : fitQuality === 'mismatch'
          ? lang === 'hinglish'
            ? ' (Thoda slow hoga)'
            : ' (Not their strong suit)'
          : '';
    gameBus.emit(
      'toast:show',
      `${t.characters[teammateId].name} → ${t.tasks[taskId].shortTitle}${fitNote}`
    );
    this.render();
  }

  private getOpeningLine(teammateId: TeammateId): string {
    const s = gameState.getState();
    const lang = s.language;
    const cfg = TEAMMATE_DIALOGUES[teammateId];

    // Prefer a recent recurring callback line if available
    for (let i = s.history.length - 1; i >= 0; i -= 1) {
      const flag = s.history[i];
      if (cfg.callbackLines[flag]) {
        return cfg.callbackLines[flag][lang];
      }
    }
    return cfg.greetings[s.teammates[teammateId].mood][lang];
  }

  private render(): void {
    if (!this.activeId) return;
    const s = gameState.getState();
    const lang = s.language;
    const t = getLocale(lang);

    if (this.isLocationTalk(this.activeId)) {
      const pack = LOCATION_CONVERSATIONS[this.activeId];
      const speakerDef = CHARACTERS[pack.speakerId];
      const speakerMeta = t.characters[pack.speakerId];

      this.speakerDotEl.style.backgroundColor = speakerDef.accentColor;
      this.speakerNameEl.textContent = speakerMeta.name;
      this.speakerRoleEl.textContent = `· ${speakerMeta.role}`;
      this.moodPillEl.textContent =
        s.currentLocation === 'mess'
          ? t.hud.locationMess
          : s.currentLocation === 'chai'
            ? t.hud.locationChai
            : t.hud.locationTerrace;

      let openingLine = pack.opening[lang];
      for (let i = s.history.length - 1; i >= 0; i -= 1) {
        const flag = s.history[i];
        if (pack.callbackOpenings[flag]) {
          openingLine = pack.callbackOpenings[flag][lang];
          break;
        }
      }
      this.textEl.textContent = this.currentReply ? this.currentReply[lang] : openingLine;

      this.choicesRowEl.replaceChildren();
      if (!this.choiceMade) {
        for (const ch of pack.choices) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn btn-sm choice-btn choice-support';
          btn.textContent = ch.label[lang];
          btn.addEventListener('click', () => {
            btn.blur();
            this.handleLocationChoice(ch);
          });
          this.choicesRowEl.appendChild(btn);
        }
      }

      this.assignSectionEl.classList.add('hidden');
      this.hintEl.textContent = t.dialogue.hint;
      this.closeBtnEl.textContent = t.dialogue.closeButton;
      return;
    }

    if (!this.isTeammate(this.activeId)) {
      // Corridor Door teaser
      this.speakerDotEl.style.backgroundColor = CHARACTERS.player.accentColor;
      this.speakerNameEl.textContent = t.objects.door;
      this.speakerRoleEl.textContent = '';
      this.moodPillEl.textContent = 'Phase 3';
      this.textEl.textContent = DOOR_TEASER_TEXT[lang];
      this.choicesRowEl.replaceChildren();
      this.assignSectionEl.classList.add('hidden');
      this.hintEl.textContent = t.dialogue.hint;
      this.closeBtnEl.textContent = t.dialogue.closeButton;
      return;
    }

    const teammateId = this.activeId;
    const tm = s.teammates[teammateId];
    const charMeta = t.characters[teammateId];
    const charDef = CHARACTERS[teammateId];

    this.speakerDotEl.style.backgroundColor = charDef.accentColor;
    this.speakerNameEl.textContent = charMeta.name;
    const assignedText = tm.assignedTaskId
      ? `${t.dialogue.currentTaskPrefix} ${t.tasks[tm.assignedTaskId].shortTitle}`
      : t.dialogue.unassignedLabel;
    this.speakerRoleEl.textContent = `· ${charMeta.role} · ${assignedText}`;
    this.moodPillEl.textContent = t.dialogue.moodLabels[tm.mood];

    // Plain-text rendering only
    this.textEl.textContent = this.currentReply
      ? this.currentReply[lang]
      : this.getOpeningLine(teammateId);

    // 4 choice buttons (Motivate / Roast / Pressure / Support) unlock in Episode 3
    const choicesUnlocked = onboarding.isFeatureUnlocked('choices');
    this.choicesRowEl.replaceChildren();
    if (choicesUnlocked && !this.choiceMade) {
      for (const style of CHOICE_ORDER) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn btn-sm choice-btn choice-${style}`;
        btn.textContent = t.dialogue.choiceLabels[style];
        btn.addEventListener('click', () => {
          btn.blur();
          this.handleChoice(teammateId, style);
        });
        this.choicesRowEl.appendChild(btn);
      }
    }

    // Quick task assignment buttons unlock in Episode 3
    if (!choicesUnlocked) {
      this.assignSectionEl.classList.add('hidden');
    } else {
      this.assignSectionEl.classList.remove('hidden');
      this.assignHeadingEl.textContent = t.dialogue.assignHeading;
      this.assignButtonsEl.replaceChildren();

      for (const taskId of TASK_ORDER) {
        const taskState = s.tasks[taskId];
        if (taskState.status === 'locked' || taskState.status === 'complete') continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        const isCurrent = tm.assignedTaskId === taskId;
        btn.className = `btn btn-sm assign-pill${isCurrent ? ' active' : ''}`;
        btn.textContent = `${t.tasks[taskId].shortTitle} (${taskState.progress}%)`;
        btn.addEventListener('click', () => {
          btn.blur();
          this.handleAssign(teammateId, taskId);
        });
        this.assignButtonsEl.appendChild(btn);
      }
    }

    this.hintEl.textContent = t.dialogue.hint;
    this.closeBtnEl.textContent = t.dialogue.closeButton;
  }
}
