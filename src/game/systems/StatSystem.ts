import type { StatEffects } from '../../data/events/randomEvents';
import type { TeammateId } from '../../data/locales';
import { gameState, type MoodId } from './GameState';

export function clampMeter(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function deriveMood(energy: number, trust: number, teamMorale: number): MoodId {
  if (energy <= 25) return 'burnt_out';
  if (trust <= 38 || teamMorale <= 35) return 'irritated';
  if (trust >= 70 && teamMorale >= 65) return 'happy';
  return 'neutral';
}

export function refreshAllTeammateMoods(): void {
  const s = gameState.getState();
  const ids: TeammateId[] = ['gamer', 'loverboy', 'vibeManager'];
  for (const id of ids) {
    const tm = s.teammates[id];
    tm.mood = deriveMood(tm.energy, tm.trust, s.team.morale);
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
  trustDelta: number
): void {
  const s = gameState.getState();
  const tm = s.teammates[id];
  tm.energy = clampMeter(tm.energy + energyDelta);
  tm.trust = clampMeter(tm.trust + trustDelta);
  tm.mood = deriveMood(tm.energy, tm.trust, s.team.morale);
}
