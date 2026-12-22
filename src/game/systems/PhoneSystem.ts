import type { Language, TeammateId } from '../../data/locales';
import { audioManager } from '../audio/AudioManager';
import { gameBus } from '../events/GameBus';
import { gameState, INITIAL_TIME_REMAINING, type PhoneNotification } from './GameState';

function computeClock(minutesRemaining: number): string {
  const elapsed = Math.max(
    0,
    Math.min(INITIAL_TIME_REMAINING, INITIAL_TIME_REMAINING - Math.round(minutesRemaining))
  );
  const totalMins = (1 * 60 + elapsed) % (24 * 60);
  const hh = Math.floor(totalMins / 60)
    .toString()
    .padStart(2, '0');
  const mm = (totalMins % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function pushPhoneMessage(
  senderId: TeammateId | 'faculty' | 'system',
  channel: 'group' | 'faculty',
  text: Record<Language, string>,
  playPing = true
): void {
  const s = gameState.getState();
  const clock = computeClock(s.timeRemaining);
  s.phone.messages.push({
    id: `msg_${Date.now()}_${s.phone.messages.length}`,
    senderId,
    channel,
    clock,
    text
  });
  if (s.phone.messages.length > 40) {
    s.phone.messages.shift();
  }
  s.phone.unreadCount += 1;
  if (playPing) audioManager.playSfx('phone_ping');
  gameState.saveProgress();
  gameBus.emit('state:changed', undefined);
}

export function pushPhoneNotification(
  kind: PhoneNotification['kind'],
  text: Record<Language, string>,
  playPing = false
): void {
  const s = gameState.getState();
  const clock = computeClock(s.timeRemaining);
  s.phone.notifications.unshift({
    id: `notif_${Date.now()}_${s.phone.notifications.length}`,
    kind,
    clock,
    text
  });
  if (s.phone.notifications.length > 25) {
    s.phone.notifications.pop();
  }
  s.phone.unreadCount += 1;
  if (playPing) audioManager.playSfx('phone_ping');
  gameState.saveProgress();
  gameBus.emit('state:changed', undefined);
}

export function markPhoneRead(): void {
  const s = gameState.getState();
  if (s.phone.unreadCount === 0) return;
  s.phone.unreadCount = 0;
  gameState.saveProgress();
  gameBus.emit('state:changed', undefined);
}
