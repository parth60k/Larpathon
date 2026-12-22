import { getLocale, type TaskId, type TeammateId } from '../data/locales';
import { TASK_DEFINITIONS, TASK_ORDER } from '../data/tasks';
import { gameBus } from '../game/events/GameBus';
import { maybeTriggerRandomEvent, triggerOnboardingFirstEvent } from '../game/systems/EventSystem';
import { gameState } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';
import { applyStatEffects } from '../game/systems/StatSystem';
import {
  assignTeammateToTask,
  getOverallProjectCompletion,
  syncTaskStatuses,
  workPersonallyOnTask
} from '../game/systems/TaskSystem';
import { advanceTime } from '../game/systems/TimeSystem';

type ActivityKind =
  | 'laptop'
  | 'bed'
  | 'phone'
  | 'travel'
  | 'mess_counter'
  | 'chai_counter'
  | 'terrace_bench';

export class ActivityPanelUI {
  private backdrop: HTMLDivElement;
  private card: HTMLElement;
  private mode: ActivityKind | null = null;

  constructor(root: HTMLElement) {
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'modal-backdrop ui-interactive hidden';

    this.card = document.createElement('section');
    this.card.className = 'activity-card';
    this.card.setAttribute('role', 'dialog');
    this.card.setAttribute('aria-modal', 'true');

    this.backdrop.appendChild(this.card);
    root.appendChild(this.backdrop);

    this.backdrop.addEventListener('click', (event) => {
      if (event.target === this.backdrop) {
        this.close();
      }
    });

    this.bindEvents();
  }

  private bindEvents(): void {
    gameBus.on('activity:open', (kind) => {
      this.open(kind);
    });

    gameBus.on('run:ended', () => {
      this.close(false);
    });

    gameBus.on('language:changed', () => {
      if (this.mode) this.render();
    });

    gameBus.on('state:changed', () => {
      if (this.mode) this.render();
    });

    gameBus.on('scene:title-ready', () => {
      this.close(false);
    });

    gameBus.on('scene:ending-ready', () => {
      this.close(false);
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.mode) {
        event.preventDefault();
        this.close();
      }
    });
  }

  public open(kind: ActivityKind): void {
    this.mode = kind;
    if (kind === 'laptop') {
      onboarding.recordLaptopOpened();
    }
    syncTaskStatuses();
    this.backdrop.classList.remove('hidden');
    this.render();
  }

  public close(emitEvent = true, checkRandomEvent = false): void {
    if (!this.mode) return;
    this.mode = null;
    this.backdrop.classList.add('hidden');
    if (emitEvent) {
      gameBus.emit('activity:close', undefined);
      if (checkRandomEvent) {
        maybeTriggerRandomEvent();
      }
    }
  }

  private render(): void {
    this.card.replaceChildren();
    if (!this.mode) return;

    if (this.mode === 'laptop') this.renderLaptop();
    else if (this.mode === 'bed') this.renderBed();
    else if (this.mode === 'phone') this.renderPhone();
    else if (this.mode === 'travel') this.renderTravel();
    else if (this.mode === 'mess_counter') this.renderMess();
    else if (this.mode === 'chai_counter') this.renderChai();
    else if (this.mode === 'terrace_bench') this.renderTerrace();
  }

  private appendHeader(title: string, subtitle: string): void {
    const header = document.createElement('div');
    header.className = 'activity-header';

    const left = document.createElement('div');
    const h2 = document.createElement('h2');
    h2.className = 'activity-title';
    h2.textContent = title;
    const p = document.createElement('p');
    p.className = 'activity-sub';
    p.textContent = subtitle;
    left.append(h2, p);

    const t = getLocale(gameState.getLanguage());
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-sm';
    closeBtn.textContent = t.activities.closeButton;
    closeBtn.addEventListener('click', () => {
      closeBtn.blur();
      this.close();
    });

    header.append(left, closeBtn);
    this.card.appendChild(header);
  }

  private renderLaptop(): void {
    const s = gameState.getState();
    const t = getLocale(s.language);
    const completion = getOverallProjectCompletion();

    this.appendHeader(t.activities.laptopHeading, t.activities.laptopSubheading);

    const topStrip = document.createElement('div');
    topStrip.className = 'team-strip';

    const totalBadge = document.createElement('span');
    totalBadge.className = 'mini-stat mini-stat-accent';
    totalBadge.textContent = `${t.hud.progressLabel}: ${completion}%`;
    topStrip.appendChild(totalBadge);

    if (completion >= 50) {
      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn btn-primary btn-sm';
      submitBtn.textContent = t.activities.submitProjectButton;
      submitBtn.addEventListener('click', () => {
        submitBtn.blur();
        this.close(false);
        gameState.getState().runStatus = 'submitted';
        gameState.clearSavedRun();
        gameBus.emit('run:ended', 'submitted');
      });
      topStrip.appendChild(submitBtn);
    }

    this.card.appendChild(topStrip);

    const list = document.createElement('div');
    list.className = 'task-list';
    const teammates: TeammateId[] = ['gamer', 'loverboy', 'vibeManager'];

    for (const taskId of TASK_ORDER) {
      const def = TASK_DEFINITIONS[taskId];
      const state = s.tasks[taskId];
      const meta = t.tasks[taskId];

      const row = document.createElement('div');
      row.className = `task-row task-${state.status}`;

      const top = document.createElement('div');
      top.className = 'task-top';

      const titleWrap = document.createElement('div');
      const title = document.createElement('strong');
      title.className = 'task-title';
      title.textContent = meta.title;
      const fit = document.createElement('span');
      fit.className = 'task-fit';
      fit.textContent = ` · ${t.activities.bestFitLabel} ${t.characters[def.bestFit].shortTag}`;
      titleWrap.append(title, fit);

      const status = document.createElement('span');
      status.className = `task-pct status-${state.status}`;
      const ownerLabel =
        state.assignedTo.length > 0
          ? state.assignedTo.map((id) => t.characters[id].shortTag).join(', ')
          : state.progress > 0 && state.status !== 'complete'
            ? t.activities.yourTaskLabel
            : t.activities.unassignedTaskLabel;

      const statusWord =
        state.status === 'locked'
          ? t.activities.lockedLabel
          : state.status === 'complete'
            ? t.activities.completeLabel
            : state.status === 'delayed'
              ? `${t.activities.delayedLabel} · ${state.progress}%`
              : state.status === 'in_progress'
                ? `${t.activities.inProgressLabel} · ${state.progress}%`
                : `${state.progress}%`;
      status.textContent = `${ownerLabel} — ${statusWord}`;

      top.append(titleWrap, status);

      const bar = document.createElement('div');
      bar.className = 'task-bar';
      const fill = document.createElement('div');
      fill.className = 'task-bar-fill';
      fill.style.width = `${state.progress}%`;
      bar.appendChild(fill);

      const desc = document.createElement('p');
      desc.className = 'task-desc';
      desc.textContent = state.status === 'locked' ? meta.dependencyHint : meta.description;

      row.append(top, bar, desc);

      if (state.status !== 'locked' && state.status !== 'complete') {
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const workBtn = document.createElement('button');
        workBtn.type = 'button';
        workBtn.className = 'btn btn-primary btn-sm';
        workBtn.textContent =
          state.assignedTo.length > 0 ? t.activities.takeOverButton : t.activities.workButton;
        workBtn.addEventListener('click', () => {
          workBtn.blur();
          this.handleWorkTask(taskId);
        });
        actions.appendChild(workBtn);

        const assignGroup = document.createElement('div');
        assignGroup.className = 'task-assign-group';
        for (const tmId of teammates) {
          const isAssigned = s.teammates[tmId].assignedTaskId === taskId;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn btn-sm assign-pill${isAssigned ? ' active' : ''}`;
          btn.textContent = t.characters[tmId].shortTag;
          btn.addEventListener('click', () => {
            btn.blur();
            assignTeammateToTask(tmId, isAssigned ? null : taskId);
            onboarding.recordAssignOrChoice();
            this.render();
          });
          assignGroup.appendChild(btn);
        }
        actions.appendChild(assignGroup);
        row.appendChild(actions);
      }

      list.appendChild(row);
    }

    this.card.appendChild(list);
  }

  private handleWorkTask(taskId: TaskId): void {
    const lang = gameState.getLanguage();
    const t = getLocale(lang);
    const taskTitle = t.tasks[taskId].shortTitle;

    this.close(false);
    gameBus.emit('action:sequence', {
      kind: 'work',
      title: taskTitle,
      subtitle:
        lang === 'hinglish'
          ? 'Laptop par lock-in karke code aur notes push kar rahe ho...'
          : 'Locked in at the laptop pushing code and notes...',
      durationMs: 1400,
      skippable: true,
      onComplete: () => {
        const { gained, efficiencyBand } = workPersonallyOnTask(taskId);
        const tiredNote =
          efficiencyBand === 'tired'
            ? lang === 'hinglish'
              ? ' (Thakaan ki wajah se slow)'
              : ' (Slower due to low stats)'
            : '';
        gameBus.emit('toast:show', `${taskTitle} +${gained}%${tiredNote}`);
        gameBus.emit('activity:close', undefined);
        if (gameState.getState().runStatus === 'playing') {
          maybeTriggerRandomEvent();
        }
      }
    });
  }

  private renderBed(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.bedHeading, t.activities.bedSubheading);

    const runSleepSequence = (
      title: string,
      effects: { energy: number; focus?: number; morale?: number; hunger: number },
      minutes: number,
      toastText: string
    ): void => {
      const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
      this.close(false);
      gameBus.emit('action:sequence', {
        kind: 'sleep',
        title,
        subtitle: t.activities.sleepingCaption,
        durationMs: 1900,
        onComplete: () => {
          applyStatEffects(effects);
          advanceTime(minutes, title);
          onboarding.recordBreakActivity();
          gameBus.emit('toast:show', toastText);
          gameBus.emit('activity:close', undefined);
          if (gameState.getState().runStatus === 'playing') {
            if (wasEp4) triggerOnboardingFirstEvent();
            else maybeTriggerRandomEvent();
          }
        }
      });
    };

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';
    grid.append(
      this.createActionCard(t.activities.napTitle, t.activities.napDesc, () =>
        runSleepSequence(
          t.activities.napTitle,
          { energy: 34, focus: 12, hunger: -5 },
          35,
          `${t.activities.napTitle} • Energy +34`
        )
      ),
      this.createActionCard(t.activities.stretchTitle, t.activities.stretchDesc, () => {
        const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
        this.close(false);
        gameBus.emit('action:sequence', {
          kind: 'stretch',
          title: t.activities.stretchTitle,
          subtitle: t.activities.stretchDesc,
          durationMs: 1200,
          skippable: true,
          onComplete: () => {
            applyStatEffects({ energy: 12, morale: 8, hunger: -3 });
            advanceTime(15, t.activities.stretchTitle);
            onboarding.recordBreakActivity();
            gameBus.emit('toast:show', `${t.activities.stretchTitle} • Energy +12`);
            gameBus.emit('activity:close', undefined);
            if (gameState.getState().runStatus === 'playing') {
              if (wasEp4) triggerOnboardingFirstEvent();
              else maybeTriggerRandomEvent();
            }
          }
        });
      })
    );
    this.card.appendChild(grid);
  }

  private renderPhone(): void {
    const s = gameState.getState();
    const t = getLocale(s.language);
    this.appendHeader(t.activities.phoneHeading, t.activities.phoneSubheading);

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';

    grid.append(
      this.createActionCard(t.activities.scrollTitle, t.activities.scrollDesc, () => {
        const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
        this.close(false);
        gameBus.emit('action:sequence', {
          kind: 'reels',
          title: t.activities.scrollTitle,
          subtitle:
            s.language === 'hinglish'
              ? '"Bas 2 minute aur"... aur 20 minute gayab ho gaye.'
              : '"Just two more minutes"... and twenty minutes vanished.',
          durationMs: 1850,
          skippable: true,
          onComplete: () => {
            applyStatEffects({ stimulation: 22, morale: 7, focus: -12 });
            advanceTime(20, t.activities.scrollTitle);
            onboarding.recordBreakActivity();
            gameBus.emit('toast:show', `${t.activities.scrollTitle} • -20m`);
            gameBus.emit('activity:close', undefined);
            if (gameState.getState().runStatus === 'playing') {
              if (wasEp4) triggerOnboardingFirstEvent();
              else maybeTriggerRandomEvent();
            }
          }
        });
      }),
      this.createActionCard(t.activities.maggiTitle, t.activities.maggiDesc, () => {
        const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
        this.close(false);
        gameBus.emit('action:sequence', {
          kind: 'eat',
          title: t.activities.maggiTitle,
          subtitle: t.activities.eatingMaggiCaption,
          durationMs: 1800,
          onComplete: () => {
            applyStatEffects({ hunger: 32, energy: 8, morale: 5 });
            advanceTime(15, t.activities.maggiTitle);
            onboarding.recordBreakActivity();
            gameBus.emit('toast:show', `${t.activities.maggiTitle} • +30 ${t.hud.hungerLabel}`);
            gameBus.emit('activity:close', undefined);
            if (gameState.getState().runStatus === 'playing') {
              if (wasEp4) triggerOnboardingFirstEvent();
              else maybeTriggerRandomEvent();
            }
          }
        });
      })
    );

    this.card.appendChild(grid);
  }

  private renderTravel(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.travelHeading, t.activities.travelSubheading);

    const goCampus = (dest: 'mess' | 'chai' | 'terrace', _label: string): void => {
      const wasActive = !onboarding.isComplete();
      onboarding.recordCampusVisit();
      this.close(false);
      gameBus.emit('activity:close', undefined);
      if (wasActive && onboarding.isComplete()) {
        gameBus.emit('toast:show', t.onboarding.completedToast);
      }
      gameBus.emit('location:travel', dest);
    };

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';
    grid.append(
      this.createActionCard(t.activities.travelMessTitle, t.activities.travelMessDesc, () =>
        goCampus('mess', t.hud.locationMess)
      ),
      this.createActionCard(t.activities.travelChaiTitle, t.activities.travelChaiDesc, () =>
        goCampus('chai', t.hud.locationChai)
      ),
      this.createActionCard(t.activities.travelTerraceTitle, t.activities.travelTerraceDesc, () =>
        goCampus('terrace', t.hud.locationTerrace)
      )
    );
    this.card.appendChild(grid);
  }

  private renderMess(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.messHeading, t.activities.messSubheading);

    const runEat = (
      title: string,
      effects: { hunger: number; energy: number; morale: number },
      minutes: number
    ): void => {
      this.close(false);
      gameBus.emit('action:sequence', {
        kind: 'eat',
        title,
        subtitle: t.activities.eatingMessCaption,
        durationMs: 1900,
        onComplete: () => {
          applyStatEffects(effects);
          advanceTime(minutes, title);
          gameBus.emit('toast:show', `${title} • +${effects.hunger} ${t.hud.hungerLabel}`);
          gameBus.emit('activity:close', undefined);
          if (gameState.getState().runStatus === 'playing') {
            maybeTriggerRandomEvent();
          }
        }
      });
    };

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';
    grid.append(
      this.createActionCard(t.activities.messThaliTitle, t.activities.messThaliDesc, () =>
        runEat(t.activities.messThaliTitle, { hunger: 52, energy: 14, morale: 4 }, 25)
      ),
      this.createActionCard(t.activities.messSnackTitle, t.activities.messSnackDesc, () =>
        runEat(t.activities.messSnackTitle, { hunger: 26, energy: 8, morale: 6 }, 15)
      )
    );
    this.card.appendChild(grid);
  }

  private renderChai(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.chaiHeading, t.activities.chaiSubheading);

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';
    grid.append(
      this.createActionCard(t.activities.chaiCuttingTitle, t.activities.chaiCuttingDesc, () => {
        this.close(false);
        gameBus.emit('action:sequence', {
          kind: 'chai',
          title: t.activities.chaiCuttingTitle,
          subtitle: t.activities.chaiSubheading,
          durationMs: 1450,
          skippable: true,
          onComplete: () => {
            const st = gameState.getState();
            const energyGain = Math.max(3, 12 - st.chaiBoostCount * 4);
            st.chaiBoostCount += 1;
            applyStatEffects({ morale: 14, trust: 9, energy: energyGain, hunger: 6 });
            advanceTime(15, t.activities.chaiCuttingTitle);
            gameBus.emit('toast:show', `${t.activities.chaiCuttingTitle} • Energy +${energyGain}`);
            gameBus.emit('activity:close', undefined);
            if (gameState.getState().runStatus === 'playing') maybeTriggerRandomEvent();
          }
        });
      }),
      this.createActionCard(t.activities.chaiBunTitle, t.activities.chaiBunDesc, () => {
        this.close(false);
        gameBus.emit('action:sequence', {
          kind: 'eat',
          title: t.activities.chaiBunTitle,
          subtitle: t.activities.chaiSubheading,
          durationMs: 1700,
          onComplete: () => {
            applyStatEffects({ hunger: 28, energy: 12, morale: 10 });
            advanceTime(20, t.activities.chaiBunTitle);
            gameBus.emit('toast:show', `${t.activities.chaiBunTitle} • +26 ${t.hud.hungerLabel}`);
            gameBus.emit('activity:close', undefined);
            if (gameState.getState().runStatus === 'playing') maybeTriggerRandomEvent();
          }
        });
      })
    );
    this.card.appendChild(grid);
  }

  private renderTerrace(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.terraceHeading, t.activities.terraceSubheading);

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';
    grid.append(
      this.createActionCard(t.activities.terraceSunsetTitle, t.activities.terraceSunsetDesc, () => {
        applyStatEffects({ energy: 22, focus: 16, morale: 14 });
        advanceTime(20, t.activities.terraceSunsetTitle);
        gameBus.emit('toast:show', `${t.activities.terraceSunsetTitle} • Energy +22`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
      }),
      this.createActionCard(t.activities.terraceBreatheTitle, t.activities.terraceBreatheDesc, () => {
        applyStatEffects({ focus: 10, morale: 10, energy: 6 });
        advanceTime(10, t.activities.terraceBreatheTitle);
        gameBus.emit('toast:show', `${t.activities.terraceBreatheTitle} • Energy +6`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
      })
    );
    this.card.appendChild(grid);
  }

  private createActionCard(
    title: string,
    desc: string,
    onClick: () => void
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'action-choice-card';
    const strong = document.createElement('strong');
    strong.className = 'action-choice-title';
    strong.textContent = title;
    const p = document.createElement('span');
    p.className = 'action-choice-desc';
    p.textContent = desc;
    btn.append(strong, p);
    btn.addEventListener('click', () => {
      btn.blur();
      onClick();
    });
    return btn;
  }
}
