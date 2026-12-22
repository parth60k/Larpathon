import { DISASTER_EVENTS, type DisasterChoice, type DisasterEventDefinition } from '../../data/events/disasterEvents';
import {
  FACULTY_BOMBS,
  type FacultyBombChoice,
  type FacultyBombDefinition
} from '../../data/events/facultyBombs';
import { audioManager } from '../audio/AudioManager';
import { gameBus } from '../events/GameBus';
import { gameState } from './GameState';
import { onboarding } from './OnboardingSystem';
import { pushPhoneMessage, pushPhoneNotification } from './PhoneSystem';
import { applyStatEffects, clampMeter } from './StatSystem';
import { syncTaskStatuses } from './TaskSystem';
import { advanceTime } from './TimeSystem';

export function maybeTriggerFacultyBomb(force = false): FacultyBombDefinition | null {
  const s = gameState.getState();
  if (s.runStatus !== 'playing' || s.facultyBomb.triggered) return null;
  if (!force && s.timeRemaining > 120) return null;

  const idx = (s.actionsTaken + s.seenEvents.length) % FACULTY_BOMBS.length;
  const chosen = FACULTY_BOMBS[idx];
  s.facultyBomb.triggered = true;
  s.facultyBomb.eventId = chosen.id;
  s.facultyBomb.resolved = false;

  // Send official faculty announcement + group chat panic to the phone FIRST
  pushPhoneMessage('faculty', 'faculty', chosen.announcement, true);
  pushPhoneMessage('gamer', 'group', chosen.groupChatPanic, false);
  pushPhoneNotification('faculty', chosen.title, false);
  audioManager.playSfx('deadline_warn');

  gameState.saveProgress();
  gameBus.emit('faculty-bomb:open', chosen);
  return chosen;
}

export function resolveFacultyBombChoice(choice: FacultyBombChoice): void {
  const s = gameState.getState();
  s.facultyBomb.resolved = true;
  s.facultyBomb.penaltyApplied = choice.acceptsGradePenalty;

  if (choice.moraleDelta || choice.coordDelta) {
    applyStatEffects({
      morale: choice.moraleDelta,
      coordination: choice.coordDelta
    });
  }
  if (choice.taskAdjust) {
    const task = s.tasks[choice.taskAdjust.taskId];
    if (task.status !== 'locked') {
      task.progress = clampMeter(task.progress + choice.taskAdjust.amount);
      syncTaskStatuses();
    }
  }

  const lang = s.language;
  if (choice.timeCost > 0) {
    advanceTime(choice.timeCost, 'Faculty Requirement');
  } else {
    gameState.saveProgress();
    gameBus.emit('state:changed', undefined);
  }
  gameBus.emit('toast:show', choice.outcomeText[lang]);
}

export function maybeTriggerDisaster(force = false): DisasterEventDefinition | null {
  const s = gameState.getState();
  if (s.runStatus !== 'playing') return null;
  if (!force) {
    if (!onboarding.isFeatureUnlocked('events')) return null;
    if (s.actionsTaken < 3 || s.actionsTaken - s.lastDisasterActionIndex < 4) return null;
    // Do not overlap with Faculty Bomb window
    if (s.timeRemaining <= 135 && !s.facultyBomb.triggered) return null;
  }

  const eligible = DISASTER_EVENTS.filter((d) => !s.seenDisasters.includes(d.id));
  if (eligible.length === 0) return null;

  const chosen = eligible[(s.actionsTaken + s.seenDisasters.length) % eligible.length];
  s.seenDisasters.push(chosen.id);
  s.lastDisasterActionIndex = s.actionsTaken;

  pushPhoneMessage('loverboy', 'group', chosen.chatPanic, true);
  pushPhoneNotification('disaster', chosen.title, false);
  audioManager.playSfx('deadline_warn');

  gameState.saveProgress();
  gameBus.emit('disaster:open', chosen);
  return chosen;
}

export function resolveDisasterChoice(choice: DisasterChoice): void {
  const s = gameState.getState();
  applyStatEffects(choice.effects);
  if (choice.taskPenalty) {
    const task = s.tasks[choice.taskPenalty.taskId];
    if (task.status !== 'locked') {
      task.progress = clampMeter(task.progress + choice.taskPenalty.amount);
      syncTaskStatuses();
    }
  }
  const lang = s.language;
  if (choice.timeCost > 0) {
    advanceTime(choice.timeCost, 'Disaster Recovery');
  } else {
    gameState.saveProgress();
    gameBus.emit('state:changed', undefined);
  }
  gameBus.emit('toast:show', choice.consequenceNote[lang]);
}
