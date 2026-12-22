import { SIDE_QUESTS, type QuestId, type SideQuestDefinition } from '../../data/quests/sideQuests';
import { audioManager } from '../audio/AudioManager';
import { gameBus } from '../events/GameBus';
import { gameState } from './GameState';
import { pushPhoneMessage, pushPhoneNotification } from './PhoneSystem';
import { adjustTeammateStats, applyStatEffects } from './StatSystem';
import { addTaskProgress } from './TaskSystem';
import { advanceTime } from './TimeSystem';

export function getQuestDefinition(id: QuestId): SideQuestDefinition | undefined {
  return SIDE_QUESTS.find((q) => q.id === id);
}

export function refreshQuestsForClock(): void {
  const s = gameState.getState();
  if (s.runStatus !== 'playing') return;

  // 1. Expire overdue available quests
  let availableCount = 0;
  for (const def of SIDE_QUESTS) {
    const q = s.quests[def.id];
    if (!q) continue;
    if (q.status === 'available') {
      if (s.timeRemaining <= q.expiresAtTimeRemaining) {
        q.status = 'expired';
        pushPhoneNotification('quest', {
          hinglish: `Side quest expire ho gaya: ${def.title.hinglish}`,
          en: `Side quest expired: ${def.title.en}`
        });
      } else {
        availableCount += 1;
      }
    }
  }

  // 2. Keep 1-2 quests temptingly available without flooding the player
  if (availableCount < 2 && s.timeRemaining > 90) {
    const unseen = SIDE_QUESTS.filter((def) => !s.quests[def.id]);
    if (unseen.length > 0) {
      const next = unseen[s.actionsTaken % unseen.length];
      s.quests[next.id] = {
        status: 'available',
        expiresAtTimeRemaining: Math.max(45, s.timeRemaining - next.expiryWindowMinutes)
      };
      pushPhoneNotification(
        'quest',
        {
          hinglish: `Naya side quest: ${next.title.hinglish} (-${next.timeCost}m)`,
          en: `New side quest: ${next.title.en} (-${next.timeCost}m)`
        },
        true
      );
      pushPhoneMessage(next.giver, 'group', next.description, false);
    }
  }
}

export function completeSideQuest(questId: QuestId): SideQuestDefinition | null {
  const def = getQuestDefinition(questId);
  const s = gameState.getState();
  const qState = s.quests[questId];
  if (!def || !qState || qState.status !== 'available') return null;

  qState.status = 'completed';
  applyStatEffects(def.effects);
  adjustTeammateStats(def.giver, 6, def.giverTrustDelta, 'happy');
  if (def.taskBonus) {
    addTaskProgress(def.taskBonus.taskId, def.taskBonus.amount);
  }

  const lang = s.language;
  pushPhoneMessage(def.giver, 'group', def.chatReaction, false);
  pushPhoneNotification('quest', {
    hinglish: `Quest done: ${def.title.hinglish}`,
    en: `Quest completed: ${def.title.en}`
  });

  // Authoritative single time deduction
  advanceTime(def.timeCost, def.title[lang]);
  audioManager.playSfx('task_complete');
  gameBus.emit('toast:show', def.outcomeText[lang]);
  return def;
}

export function declineSideQuest(questId: QuestId): void {
  const s = gameState.getState();
  const qState = s.quests[questId];
  if (!qState || qState.status !== 'available') return;
  qState.status = 'failed';
  gameState.saveProgress();
  gameBus.emit('state:changed', undefined);
}
