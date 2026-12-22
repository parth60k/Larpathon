import { getLocale, type TeammateId } from '../../data/locales';
import { TASK_DEFINITIONS, TASK_ORDER } from '../../data/tasks';
import { audioManager } from '../audio/AudioManager';
import { gameBus } from '../events/GameBus';
import { maybeTriggerFacultyBomb } from './ChaosSystem';
import { gameState } from './GameState';
import { pushPhoneMessage, pushPhoneNotification } from './PhoneSystem';
import { refreshQuestsForClock } from './QuestSystem';
import { clampMeter, refreshAllTeammateMoods } from './StatSystem';
import { addTaskProgress, getOverallProjectCompletion, syncTaskStatuses } from './TaskSystem';

export function formatTimeRemaining(minutes: number, hoursShort: string, minsShort: string): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}${hoursShort} ${m.toString().padStart(2, '0')}${minsShort}`;
}

export function formatClockTime(minutesRemaining: number): string {
  // Run runs from 21:00 (720m remaining) to 09:00 next morning (0m remaining)
  const elapsed = Math.max(0, Math.min(720, 720 - Math.round(minutesRemaining)));
  const totalMins = (21 * 60 + elapsed) % (24 * 60);
  const hh = Math.floor(totalMins / 60)
    .toString()
    .padStart(2, '0');
  const mm = (totalMins % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function advanceTime(minutes: number, reasonLabel?: string): void {
  const s = gameState.getState();
  if (s.runStatus !== 'playing') return;

  const cost = Math.max(0, Math.round(minutes));
  if (cost === 0) return;

  const fromClock = formatClockTime(s.timeRemaining);
  s.timeRemaining = Math.max(0, s.timeRemaining - cost);
  const toClock = formatClockTime(s.timeRemaining);
  s.actionsTaken += 1;

  // Dynamic music tension when under 2 hours remaining
  if (s.timeRemaining <= 120) {
    audioManager.setDeadlineUrgency(true);
    if (s.timeRemaining + cost > 120) {
      audioManager.playSfx('deadline_warn');
    }
  }

  // Visible time deduction notification (single authoritative emission)
  gameBus.emit('time:deducted', {
    fromClock,
    toClock,
    deltaMinutes: cost,
    label: reasonLabel ?? ''
  });

  // Natural mild hunger drain over time
  if (cost >= 10) {
    s.player.hunger = clampMeter(s.player.hunger - Math.round(cost * 0.14));
  }

  // Assigned teammates independently progress their tasks over in-game time
  const lang = s.language;
  const loc = getLocale(lang);
  const teammateIds: TeammateId[] = ['gamer', 'loverboy', 'vibeManager'];

  for (const tmId of teammateIds) {
    const tm = s.teammates[tmId];
    if (!tm.assignedTaskId) continue;

    const taskId = tm.assignedTaskId;
    const taskState = s.tasks[taskId];
    if (taskState.status === 'locked' || taskState.status === 'complete') {
      continue;
    }

    const def = TASK_DEFINITIONS[taskId];
    const timeFactor = Math.min(1.5, cost / 40);
    const fitMultiplier =
      def.bestFit === tmId ? 1.45 : def.secondaryFit === tmId ? 1.12 : 0.72;
    const moodMultiplier =
      tm.mood === 'excited'
        ? 1.3
        : tm.mood === 'happy' || tm.mood === 'relaxed'
          ? 1.15
          : tm.mood === 'neutral'
            ? 1.0
            : tm.mood === 'annoyed'
              ? 0.68
              : 0.45; // stressed / disappointed slows progress noticeably
    const coordBonus = 0.85 + (s.team.coordination / 100) * 0.35;

    const gain = Math.max(
      2,
      Math.round(def.baseNpcGain * timeFactor * fitMultiplier * moodMultiplier * coordBonus)
    );
    const wasComplete = taskState.progress >= 100;
    addTaskProgress(taskId, gain);
    tm.energy = clampMeter(tm.energy - Math.round(cost * 0.14));

    if (!wasComplete && s.tasks[taskId].progress >= 100) {
      audioManager.playSfx('task_complete');
      const tmName = loc.characters[tmId].name;
      const msgH = `${tmName} ne ${getLocale('hinglish').tasks[taskId].title} complete kar diya!`;
      const msgE = `${tmName} finally finished ${getLocale('en').tasks[taskId].title}!`;
      gameBus.emit('toast:show', lang === 'hinglish' ? msgH : msgE);
      pushPhoneMessage(tmId, 'group', {
        hinglish: `Done bro! ${getLocale('hinglish').tasks[taskId].shortTitle} push kar diya hai!`,
        en: `Done bro! Just pushed ${getLocale('en').tasks[taskId].shortTitle} to the repo!`
      });
      pushPhoneNotification('task', { hinglish: msgH, en: msgE });
      tm.assignedTaskId = null;
      tm.availability = 'available';
    }
  }

  syncTaskStatuses();
  refreshAllTeammateMoods();
  refreshQuestsForClock();

  // Check run completion or deadline reached
  const allComplete = TASK_ORDER.every((id) => s.tasks[id].progress >= 100);
  if (allComplete || getOverallProjectCompletion() >= 100) {
    s.runStatus = 'submitted';
    gameState.clearSavedRun();
    gameBus.emit('run:ended', 'submitted');
  } else if (s.timeRemaining <= 0) {
    s.runStatus = 'deadline_missed';
    gameState.clearSavedRun();
    gameBus.emit('run:ended', 'deadline_missed');
  } else {
    gameState.saveProgress();
    // Trigger the once-per-run Faculty Bomb when crossing <= 2h remaining
    if (s.timeRemaining <= 120 && !s.facultyBomb.triggered) {
      maybeTriggerFacultyBomb();
    }
  }

  gameBus.emit('state:changed', undefined);
}
