import type { StatEffects } from '../../data/events/randomEvents';
import type { TeammateId } from '../../data/locales';
import { gameState, type MoodId } from './GameState';

export function clampMeter(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function deriveMood(
  energy: number,
  trust: number,
  teamMorale: number,
  currentMood?: MoodId
): MoodId {
  if (energy <= 24) return 'stressed';
  if (trust <= 32) return 'disappointed';
  if (trust <= 44 || teamMorale <= 36) return 'annoyed';
  if (trust >= 82 && teamMorale >= 76 && energy >= 55) return 'excited';
  if (trust >= 70 && teamMorale >= 66) return 'happy';
  if (currentMood === 'relaxed' && trust >= 55) return 'relaxed';
  return 'neutral';
}

export function setTeammateEmotion(id: TeammateId, mood: MoodId): void {
  const s = gameState.getState();
  s.teammates[id].mood = mood;
  gameState.saveProgress();
}

export function refreshAllTeammateMoods(): void {
  const s = gameState.getState();
  const ids: TeammateId[] = ['gamer', 'loverboy', 'vibeManager'];
  for (const id of ids) {
    const tm = s.teammates[id];
    tm.mood = deriveMood(tm.energy, tm.trust, s.team.morale, tm.mood);
  }
}

export function applyStatEffects(effects: StatEffects): void {
  const s = gameState.getState();

  if (effects.hunger !== undefined) {
    s.player.hunger = clampMeter(s.player.hunger + effects.hunger);
  }
  if (effects.energy !== undefined) {
    s.player.energy = clampMeter(s.player.energy + effects.energy);
  }
  if (effects.focus !== undefined) {
    s.player.focus = clampMeter(s.player.focus + effects.focus);
  }
  if (effects.stimulation !== undefined) {
    s.player.stimulation = clampMeter(s.player.stimulation + effects.stimulation);
  }
  if (effects.morale !== undefined) {
    s.team.morale = clampMeter(s.team.morale + effects.morale);
  }
  if (effects.trust !== undefined) {
    s.team.trust = clampMeter(s.team.trust + effects.trust);
  }
  if (effects.coordination !== undefined) {
    s.team.coordination = clampMeter(s.team.coordination + effects.coordination);
  }

  refreshAllTeammateMoods();
}

export function adjustTeammateStats(
  id: TeammateId,
  energyDelta: number,
  trustDelta: number,
  explicitEmotion?: MoodId
): void {
  const s = gameState.getState();
  const tm = s.teammates[id];
  tm.energy = clampMeter(tm.energy + energyDelta);
  tm.trust = clampMeter(tm.trust + trustDelta);
  tm.mood = explicitEmotion ?? deriveMood(tm.energy, tm.trust, s.team.morale, tm.mood);
}
