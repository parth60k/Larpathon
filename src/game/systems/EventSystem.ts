import { RANDOM_EVENTS, type RandomEventChoice, type RandomEventDefinition } from '../../data/events/randomEvents';
import { gameBus } from '../events/GameBus';
import { gameState } from './GameState';
import { applyStatEffects } from './StatSystem';
import { addTaskProgress, getOverallProjectCompletion } from './TaskSystem';
import { advanceTime } from './TimeSystem';

export function maybeTriggerRandomEvent(): RandomEventDefinition | null {
  const s = gameState.getState();
  if (s.runStatus !== 'playing') return null;

  // Deterministic pacing: trigger a contextual event every 2 meaningful actions
  if (s.actionsTaken < 2 || s.actionsTaken - s.lastEventActionIndex < 2) {
    return null;
  }

  const completion = getOverallProjectCompletion();
  const currentLoc = s.currentLocation;
  const eligible = RANDOM_EVENTS.filter((ev) => {
    if (s.seenEvents.includes(ev.id)) return false;
    if (ev.locations && !ev.locations.includes(currentLoc)) return false;
    if (!ev.locations && currentLoc !== 'hostel') return false;
    if (ev.minProgress !== undefined && completion < ev.minProgress) return false;
    if (ev.maxTimeRemaining !== undefined && s.timeRemaining > ev.maxTimeRemaining) return false;
    return true;
  });

  if (eligible.length === 0) return null;

  // Deterministic index based on actionsTaken + timeRemaining
  const pickIndex = (s.actionsTaken + Math.floor(s.timeRemaining / 15)) % eligible.length;
  const chosen = eligible[pickIndex];
  s.seenEvents.push(chosen.id);
  s.lastEventActionIndex = s.actionsTaken;

  gameBus.emit('event:open', chosen);
  return chosen;
}

export function resolveRandomEventChoice(choice: RandomEventChoice): void {
  if (choice.callbackFlag) {
    gameState.addHistoryFlag(choice.callbackFlag);
  }
  applyStatEffects(choice.effects);
  if (choice.effects.taskDelta) {
    addTaskProgress(choice.effects.taskDelta.taskId, choice.effects.taskDelta.amount);
  }
  if (choice.effects.timeCost) {
    advanceTime(choice.effects.timeCost);
  } else {
    gameBus.emit('state:changed', undefined);
  }
}
