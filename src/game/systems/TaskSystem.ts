import type { TaskId, TeammateId } from '../../data/locales';
import { TASK_DEFINITIONS, TASK_ORDER } from '../../data/tasks';
import { gameBus } from '../events/GameBus';
import { gameState } from './GameState';
import { applyStatEffects, clampMeter } from './StatSystem';
import { advanceTime } from './TimeSystem';

export function areDependenciesMet(taskId: TaskId): boolean {
  const s = gameState.getState();
  const def = TASK_DEFINITIONS[taskId];
  return def.dependencies.every((dep) => s.tasks[dep.taskId].progress >= dep.minProgress);
}

export function syncTaskStatuses(): void {
  const s = gameState.getState();
  for (const id of TASK_ORDER) {
    const t = s.tasks[id];
    if (t.progress >= 100) {
      t.progress = 100;
      t.status = 'complete';
    } else if (!areDependenciesMet(id)) {
      t.status = 'locked';
    } else if (t.assignedTo.length > 0) {
      const anyDelayed = t.assignedTo.some((tmId) => {
        const tm = s.teammates[tmId];
        return tm.mood === 'annoyed' || tm.mood === 'stressed' || tm.mood === 'disappointed';
      });
      t.status = anyDelayed ? 'delayed' : 'in_progress';
    } else if (t.progress > 0) {
      t.status = 'in_progress';
    } else {
      t.status = 'available';
    }
  }
}

export function addTaskProgress(taskId: TaskId, amount: number): number {
  const s = gameState.getState();
  const t = s.tasks[taskId];
  if (t.status === 'locked') return 0;
  const before = t.progress;
  t.progress = clampMeter(t.progress + amount);
  syncTaskStatuses();
  return t.progress - before;
}

export function getOverallProjectCompletion(): number {
  const s = gameState.getState();
  let weightedSum = 0;
  let totalWeight = 0;
  for (const id of TASK_ORDER) {
    const def = TASK_DEFINITIONS[id];
    weightedSum += s.tasks[id].progress * def.weight;
    totalWeight += def.weight;
  }
  return Math.round(weightedSum / totalWeight);
}

export function assignTeammateToTask(teammateId: TeammateId, taskId: TaskId | null): {
  fitQuality: 'best' | 'good' | 'mismatch' | 'cleared';
} {
  const s = gameState.getState();
  const tm = s.teammates[teammateId];

  // Remove from previous task
  if (tm.assignedTaskId) {
    const prev = s.tasks[tm.assignedTaskId];
    prev.assignedTo = prev.assignedTo.filter((id) => id !== teammateId);
  }

  tm.assignedTaskId = taskId;
  if (!taskId) {
    tm.availability = 'available';
    syncTaskStatuses();
    gameBus.emit('state:changed', undefined);
    return { fitQuality: 'cleared' };
  }

  const target = s.tasks[taskId];
  if (!target.assignedTo.includes(teammateId)) {
    target.assignedTo.push(teammateId);
  }
  tm.availability = 'busy';

  const def = TASK_DEFINITIONS[taskId];
  let fitQuality: 'best' | 'good' | 'mismatch' = 'mismatch';
  if (def.bestFit === teammateId) {
    fitQuality = 'best';
    applyStatEffects({ coordination: 4, morale: 3 });
  } else if (def.secondaryFit === teammateId) {
    fitQuality = 'good';
    applyStatEffects({ coordination: 2 });
  } else {
    // Mismatch is a mild setback, never a dead end
    applyStatEffects({ coordination: -3 });
  }

  syncTaskStatuses();
  gameBus.emit('state:changed', undefined);
  return { fitQuality };
}

export function workPersonallyOnTask(taskId: TaskId): {
  gained: number;
  efficiencyBand: 'high' | 'normal' | 'tired';
} {
  const s = gameState.getState();
  syncTaskStatuses();
  if (s.tasks[taskId].status === 'locked' || s.tasks[taskId].status === 'complete') {
    return { gained: 0, efficiencyBand: 'normal' };
  }

  const def = TASK_DEFINITIONS[taskId];
  const { hunger, energy, focus } = s.player;

  let efficiency = 1.0;
  let efficiencyBand: 'high' | 'normal' | 'tired' = 'normal';
  if (energy < 20 || hunger < 20) {
    efficiency = 0.58;
    efficiencyBand = 'tired';
  } else if (energy < 35 || hunger < 35 || focus < 30) {
    efficiency = 0.78;
    efficiencyBand = 'tired';
  } else if (energy >= 65 && focus >= 60 && hunger >= 50) {
    efficiency = 1.24;
    efficiencyBand = 'high';
  }

  const fitBonus = def.bestFit === 'player' ? 1.28 : def.secondaryFit === 'player' ? 1.1 : 0.98;
  const coordFactor = 0.92 + (s.team.coordination / 100) * 0.22;
  const rawGain = Math.round(def.basePlayerGain * efficiency * fitBonus * coordFactor);

  const gained = addTaskProgress(taskId, rawGain);
  applyStatEffects({
    energy: -11,
    focus: -6,
    hunger: -4,
    coordination: 2
  });
  advanceTime(35, def.id.toUpperCase());

  return { gained, efficiencyBand };
}
