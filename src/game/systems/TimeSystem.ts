import type { TeammateId } from '../../data/locales';
import { TASK_DEFINITIONS, TASK_ORDER } from '../../data/tasks';
import { gameBus } from '../events/GameBus';
import { gameState } from './GameState';
import { clampMeter, refreshAllTeammateMoods } from './StatSystem';
import { addTaskProgress, getOverallProjectCompletion, syncTaskStatuses } from './TaskSystem';

export function formatTimeRemaining(minutes: number, hoursShort: string, minsShort: string): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}${hoursShort} ${m.toString().padStart(2, '0')}${minsShort}`;
}

export function advanceTime(minutes: number): void {
  const s = gameState.getState();
  if (s.runStatus !== 'playing') return;

  const cost = Math.max(0, Math.round(minutes));
  s.timeRemaining = Math.max(0, s.timeRemaining - cost);
  s.actionsTaken += 1;

  // Natural mild hunger drain over time
  if (cost >= 10) {
    s.player.hunger = clampMeter(s.player.hunger - Math.round(cost * 0.14));
  }

  // Assigned teammates passively contribute deterministic progress while time passes
  const teammateIds: TeammateId[] = ['gamer', 'loverboy', 'vibeManager'];
  for (const tmId of teammateIds) {
    const tm = s.teammates[tmId];
    if (!tm.assignedTaskId) continue;

    const taskState = s.tasks[tm.assignedTaskId];
    if (taskState.status === 'locked' || taskState.status === 'complete') {
      continue;
    }

    const def = TASK_DEFINITIONS[tm.assignedTaskId];
    const timeFactor = Math.min(1.5, cost / 40);
    const fitMultiplier =
      def.bestFit === tmId ? 1.45 : def.secondaryFit === tmId ? 1.1 : 0.72;
    const moodMultiplier =
      tm.mood === 'happy'
        ? 1.15
        : tm.mood === 'neutral'
          ? 1.0
          : tm.mood === 'irritated'
            ? 0.78
            : 0.55;
    const coordBonus = 0.85 + (s.team.coordination / 100) * 0.35;

    const gain = Math.max(
      2,
      Math.round(def.baseNpcGain * timeFactor * fitMultiplier * moodMultiplier * coordBonus)
    );
    addTaskProgress(tm.assignedTaskId, gain);
    tm.energy = clampMeter(tm.energy - Math.round(cost * 0.15));
  }

  syncTaskStatuses();
  refreshAllTeammateMoods();

  // Check run completion or deadline reached
  const allComplete = TASK_ORDER.every((id) => s.tasks[id].progress >= 100);
  if (allComplete) {
    s.runStatus = 'submitted';
    gameState.clearSavedRun();
    gameBus.emit('run:ended', 'submitted');
  } else if (s.timeRemaining <= 0) {
    s.runStatus = 'deadline_missed';
    gameState.clearSavedRun();
    gameBus.emit('run:ended', 'deadline_missed');
  } else if (getOverallProjectCompletion() >= 100) {
    s.runStatus = 'submitted';
    gameState.clearSavedRun();
    gameBus.emit('run:ended', 'submitted');
  } else {
    gameState.saveProgress();
  }

  gameBus.emit('state:changed', undefined);
}
