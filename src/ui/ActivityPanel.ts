import { getLocale, type TaskId, type TeammateId } from '../data/locales';
import { TASK_DEFINITIONS, TASK_ORDER } from '../data/tasks';
import { gameBus } from '../game/events/GameBus';
import { maybeTriggerRandomEvent, triggerOnboardingFirstEvent } from '../game/systems/EventSystem';
import { gameState, type RunStatus } from '../game/systems/GameState';
import { onboarding } from '../game/systems/OnboardingSystem';
import { applyStatEffects } from '../game/systems/StatSystem';
import {
  assignTeammateToTask,
  getOverallProjectCompletion,
  syncTaskStatuses,
  workPersonallyOnTask
} from '../game/systems/TaskSystem';
import { advanceTime, formatTimeRemaining } from '../game/systems/TimeSystem';

type ActivityKind =
  | 'laptop'
  | 'bed'
  | 'phone'
  | 'travel'
  | 'mess_counter'
  | 'chai_counter'
  | 'terrace_bench';

type ModalMode = ActivityKind | 'run_summary' | null;

export class ActivityPanelUI {
  private backdrop: HTMLDivElement;
  private card: HTMLElement;
  private mode: ModalMode = null;
  private endedStatus: RunStatus = 'playing';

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
      if (event.target === this.backdrop && this.mode !== 'run_summary') {
        this.close();
      }
    });

    this.bindEvents();
  }

  private bindEvents(): void {
    gameBus.on('activity:open', (kind) => {
      this.open(kind);
    });

    gameBus.on('run:ended', (status) => {
      this.endedStatus = status;
      this.mode = 'run_summary';
      this.backdrop.classList.remove('hidden');
      this.render();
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

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.mode && this.mode !== 'run_summary') {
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

    if (this.mode === 'laptop') {
      this.renderLaptop();
    } else if (this.mode === 'bed') {
      this.renderBed();
    } else if (this.mode === 'phone') {
      this.renderPhone();
    } else if (this.mode === 'travel') {
      this.renderTravel();
    } else if (this.mode === 'mess_counter') {
      this.renderMess();
    } else if (this.mode === 'chai_counter') {
      this.renderChai();
    } else if (this.mode === 'terrace_bench') {
      this.renderTerrace();
    } else if (this.mode === 'run_summary') {
      this.renderRunSummary();
    }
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

    header.appendChild(left);

    if (this.mode !== 'run_summary') {
      const t = getLocale(gameState.getLanguage());
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-sm';
      closeBtn.textContent = t.activities.closeButton;
      closeBtn.addEventListener('click', () => {
        closeBtn.blur();
        this.close();
      });
      header.appendChild(closeBtn);
    }

    this.card.appendChild(header);
  }

  private renderLaptop(): void {
    const s = gameState.getState();
    const lang = s.language;
    const t = getLocale(lang);

    this.appendHeader(t.activities.laptopHeading, t.activities.laptopSubheading);

    // Compact team summary strip (Trust & Coordination)
    const teamStrip = document.createElement('div');
    teamStrip.className = 'team-strip';
    const trustBadge = document.createElement('span');
    trustBadge.className = 'mini-stat';
    trustBadge.textContent = `${t.hud.trustLabel}: ${s.team.trust}/100`;
    const coordBadge = document.createElement('span');
    coordBadge.className = 'mini-stat';
    coordBadge.textContent = `${t.hud.coordinationLabel}: ${s.team.coordination}/100`;
    const totalBadge = document.createElement('span');
    totalBadge.className = 'mini-stat mini-stat-accent';
    totalBadge.textContent = `${t.hud.progressLabel}: ${getOverallProjectCompletion()}%`;
    teamStrip.append(totalBadge, trustBadge, coordBadge);
    this.card.appendChild(teamStrip);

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
      status.className = 'task-pct';
      status.textContent =
        state.status === 'locked'
          ? `🔒 ${t.activities.lockedLabel}`
          : state.status === 'complete'
            ? `✓ ${t.activities.completeLabel}`
            : `${state.progress}%`;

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
        workBtn.textContent = t.activities.workButton;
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
          btn.textContent = `${isAssigned ? '✓ ' : ''}${t.characters[tmId].shortTag}`;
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
    const { gained, efficiencyBand } = workPersonallyOnTask(taskId);
    const lang = gameState.getLanguage();
    const t = getLocale(lang);
    const tiredNote =
      efficiencyBand === 'tired'
        ? lang === 'hinglish'
          ? ' (Thakaan ki wajah se slow)'
          : ' (Slower due to low stats)'
        : '';
    gameBus.emit('toast:show', `${t.tasks[taskId].shortTitle} +${gained}% • 45m${tiredNote}`);
    if (gameState.getState().runStatus === 'playing') {
      this.close(true, true);
    }
  }

  private renderBed(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.bedHeading, t.activities.bedSubheading);

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';

    grid.append(
      this.createActionCard(t.activities.napTitle, t.activities.napDesc, () => {
        const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
        applyStatEffects({ energy: 32, focus: 12, hunger: -8 });
        advanceTime(40);
        onboarding.recordBreakActivity();
        gameBus.emit('toast:show', `${t.activities.napTitle} • Energy +32, Focus +12`);
        if (gameState.getState().runStatus === 'playing') {
          this.close(true, !wasEp4);
          if (wasEp4) triggerOnboardingFirstEvent();
        }
      }),
      this.createActionCard(t.activities.stretchTitle, t.activities.stretchDesc, () => {
        const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
        applyStatEffects({ energy: 12, morale: 8, hunger: -3 });
        advanceTime(15);
        onboarding.recordBreakActivity();
        gameBus.emit('toast:show', `${t.activities.stretchTitle} • Energy +12, Morale +8`);
        if (gameState.getState().runStatus === 'playing') {
          this.close(true, !wasEp4);
          if (wasEp4) triggerOnboardingFirstEvent();
        }
      })
    );

    this.card.appendChild(grid);
  }

  private renderPhone(): void {
    const s = gameState.getState();
    const t = getLocale(s.language);
    this.appendHeader(t.activities.phoneHeading, t.activities.phoneSubheading);

    const strip = document.createElement('div');
    strip.className = 'team-strip';
    const stim = document.createElement('span');
    stim.className = 'mini-stat';
    stim.textContent = `${t.hud.stimulationLabel}: ${s.player.stimulation}/100`;
    const hunger = document.createElement('span');
    hunger.className = 'mini-stat';
    hunger.textContent = `${t.hud.hungerLabel}: ${s.player.hunger}/100`;
    strip.append(stim, hunger);
    this.card.appendChild(strip);

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';

    grid.append(
      this.createActionCard(t.activities.scrollTitle, t.activities.scrollDesc, () => {
        const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
        applyStatEffects({ stimulation: 22, morale: 7, focus: -12 });
        advanceTime(20);
        onboarding.recordBreakActivity();
        gameBus.emit('toast:show', `${t.activities.scrollTitle} • Dopamine +22, Focus -12`);
        if (gameState.getState().runStatus === 'playing') {
          this.close(true, !wasEp4);
          if (wasEp4) triggerOnboardingFirstEvent();
        }
      }),
      this.createActionCard(t.activities.maggiTitle, t.activities.maggiDesc, () => {
        const wasEp4 = !onboarding.isComplete() && onboarding.getState().episode === 4;
        applyStatEffects({ hunger: 30, energy: 8, morale: 5 });
        advanceTime(15);
        onboarding.recordBreakActivity();
        gameBus.emit('toast:show', `${t.activities.maggiTitle} • +30 ${t.hud.hungerLabel}`);
        if (gameState.getState().runStatus === 'playing') {
          this.close(true, !wasEp4);
          if (wasEp4) triggerOnboardingFirstEvent();
        }
      })
    );

    this.card.appendChild(grid);
  }

  private renderTravel(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.travelHeading, t.activities.travelSubheading);

    const goCampus = (dest: 'mess' | 'chai' | 'terrace'): void => {
      const wasActive = !onboarding.isComplete();
      onboarding.recordCampusVisit();
      if (wasActive && onboarding.isComplete()) {
        gameBus.emit('toast:show', t.onboarding.completedToast);
      }
      this.close(true, false);
      gameBus.emit('location:travel', dest);
    };

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';
    grid.append(
      this.createActionCard(t.activities.travelMessTitle, t.activities.travelMessDesc, () =>
        goCampus('mess')
      ),
      this.createActionCard(t.activities.travelChaiTitle, t.activities.travelChaiDesc, () =>
        goCampus('chai')
      ),
      this.createActionCard(t.activities.travelTerraceTitle, t.activities.travelTerraceDesc, () =>
        goCampus('terrace')
      )
    );
    this.card.appendChild(grid);
  }

  private renderMess(): void {
    const t = getLocale(gameState.getLanguage());
    this.appendHeader(t.activities.messHeading, t.activities.messSubheading);

    const grid = document.createElement('div');
    grid.className = 'action-cards-grid';
    grid.append(
      this.createActionCard(t.activities.messThaliTitle, t.activities.messThaliDesc, () => {
        applyStatEffects({ hunger: 48, energy: 14, morale: 4 });
        advanceTime(25);
        gameBus.emit('toast:show', `${t.activities.messThaliTitle} • +48 ${t.hud.hungerLabel}`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
      }),
      this.createActionCard(t.activities.messSnackTitle, t.activities.messSnackDesc, () => {
        applyStatEffects({ hunger: 24, energy: 8, morale: 6 });
        advanceTime(15);
        gameBus.emit('toast:show', `${t.activities.messSnackTitle} • +24 ${t.hud.hungerLabel}`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
      })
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
        applyStatEffects({ morale: 16, trust: 10, energy: 12, hunger: 8 });
        advanceTime(20);
        gameBus.emit('toast:show', `${t.activities.chaiCuttingTitle} • Morale +16, Trust +10`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
      }),
      this.createActionCard(t.activities.chaiBunTitle, t.activities.chaiBunDesc, () => {
        applyStatEffects({ hunger: 26, energy: 14, morale: 12 });
        advanceTime(25);
        gameBus.emit('toast:show', `${t.activities.chaiBunTitle} • +26 ${t.hud.hungerLabel}`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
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
        applyStatEffects({ energy: 22, focus: 18, morale: 14 });
        advanceTime(25);
        gameBus.emit('toast:show', `${t.activities.terraceSunsetTitle} • Energy +22, Focus +18`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
      }),
      this.createActionCard(t.activities.terraceBreatheTitle, t.activities.terraceBreatheDesc, () => {
        applyStatEffects({ focus: 10, morale: 10, energy: 6 });
        advanceTime(10);
        gameBus.emit('toast:show', `${t.activities.terraceBreatheTitle} • Focus +10, Morale +10`);
        if (gameState.getState().runStatus === 'playing') this.close(true, true);
      })
    );
    this.card.appendChild(grid);
  }

  private renderRunSummary(): void {
    const s = gameState.getState();
    const t = getLocale(s.language);
    const heading =
      this.endedStatus === 'submitted'
        ? t.activities.runCompleteHeading
        : t.activities.deadlineMissedHeading;

    this.appendHeader(heading, `${t.title.gameName} — Phase 2 Core Loop`);

    const stats = document.createElement('div');
    stats.className = 'team-strip';

    const pStat = document.createElement('span');
    pStat.className = 'mini-stat mini-stat-accent';
    pStat.textContent = `${t.activities.runSummaryProject}: ${getOverallProjectCompletion()}%`;

    const tStat = document.createElement('span');
    tStat.className = 'mini-stat';
    tStat.textContent = `${t.activities.runSummaryTime}: ${formatTimeRemaining(
      s.timeRemaining,
      t.hud.hoursShort,
      t.hud.minsShort
    )}`;

    const mStat = document.createElement('span');
    mStat.className = 'mini-stat';
    mStat.textContent = `${t.activities.runSummaryMorale}: ${s.team.morale}/100`;

    stats.append(pStat, tStat, mStat);
    this.card.appendChild(stats);

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'btn btn-primary';
    replayBtn.textContent = t.activities.playAgainButton;
    replayBtn.addEventListener('click', () => {
      replayBtn.blur();
      gameState.resetRun();
      this.close(true, false);
      gameBus.emit('state:changed', undefined);
    });
    this.card.appendChild(replayBtn);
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
