import { getLocale, type TeammateId } from '../../data/locales';
import { TASK_DEFINITIONS, TASK_ORDER } from '../../data/tasks';
import { audioManager } from '../audio/AudioManager';
import { gameBus } from '../events/GameBus';
import { maybeTriggerFacultyBomb } from './ChaosSystem';
import { gameState, INITIAL_TIME_REMAINING } from './GameState';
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
  // 8-hour all-nighter sprint: 01:00 AM (480m remaining) -> 09:00 AM (0m remaining)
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

export function computeUrgencyStage(minutesRemaining: number): 0 | 1 | 2 | 3 {
  if (minutesRemaining <= 60) return 3;
  if (minutesRemaining <= 120) return 2;
  if (minutesRemaining <= 180) return 1;
  return 0;
}

function handleUrgencyTransition(newStage: 1 | 2 | 3): void {
  const s = gameState.getState();
  const lang = s.language;

  if (newStage === 1) {
    // 3 hours remaining: reminders & teammates getting serious
    pushPhoneMessage('gamer', 'group', {
      hinglish: 'Bhai sirf 3 ghante bache hain! Tasks time pe khatam honge na?',
      en: 'Bro only 3 hours left! Are we actually finishing these tasks in time?'
    });
    pushPhoneMessage(
      'loverboy',
      'group',
      {
        hinglish: 'Main slides check kar raha hoon — research aur demo ready rakho guys.',
        en: 'Checking the presentation deck — make sure research and demo are ready.'
      },
      false
    );
    pushPhoneMessage(
      'vibeManager',
      'group',
      {
        hinglish: 'Okay jokes aside, ab lock-in karna padega. Zero distractions.',
        en: 'Okay jokes aside, time to lock in for real. No more distractions.'
      },
      false
    );
    pushPhoneNotification('deadline', {
      hinglish: '3 ghante bache hain! Teammates serious ho gaye.',
      en: '3 hours remaining! Your teammates are getting serious.'
    });
    gameBus.emit(
      'toast:show',
      lang === 'hinglish'
        ? '3 ghante bache hain — squad ab tension mein aa rahi hai.'
        : '3 hours left — the squad is starting to feel the clock.'
    );
  } else if (newStage === 2) {
    // 2 hours remaining: anxious stage + urgent music
    audioManager.setDeadlineUrgency(true, 1);
    audioManager.playSfx('deadline_warn');
    pushPhoneMessage('gamer', 'group', {
      hinglish: '2 GHANTE BACHE HAIN!! Meri screen freeze ho rahi hai, jaldi sync karo!',
      en: '2 HOURS LEFT!! My screen is lagging, someone sync the repo NOW!'
    });
    pushPhoneMessage(
      'vibeManager',
      'group',
      {
        hinglish: 'Mera dil tez dhadak raha hai bhai, unfinished tasks ka kya karein?',
        en: 'My heart rate is literally spiking bro, what about the unfinished tasks?'
      },
      false
    );
    pushPhoneNotification('deadline', {
      hinglish: '2 ghante bache! Sab anxious ho rahe hain.',
      en: '2 hours left! Everyone is visibly anxious.'
    });
    gameBus.emit('camera:impact', 'soft');
  } else if (newStage === 3) {
    // 1 hour remaining: FULL PANIC MODE
    audioManager.setDeadlineUrgency(true, 2);
    audioManager.playSfx('deadline_warn');
    pushPhoneMessage('gamer', 'group', {
      hinglish: '1 GHANTA BACHA HAI!! CODE FATT RAHA HAI, KISNE MERGE KIYA?!',
      en: '1 HOUR LEFT!! EVERYTHING IS BREAKING, WHO MERGED TO MAIN?!'
    });
    pushPhoneMessage(
      'loverboy',
      'group',
      {
        hinglish: 'Bhai mujhe mat blame kar! PPT mein screenshots toh tune bheje hi nahi!',
        en: 'Do NOT blame me! You never even sent the screenshots for the slides!'
      },
      false
    );
    pushPhoneMessage(
      'vibeManager',
      'group',
      {
        hinglish: 'CHUP HO JAO SAB!! Laptop pe aao aur jo bacha hai push karo!!',
        en: 'EVERYBODY STOP ARGUING!! Get to the laptop and push whatever works!!'
      },
      false
    );
    pushPhoneNotification('deadline', {
      hinglish: 'FINAL HOUR! Full panic mode — submission 1 ghante mein!',
      en: 'FINAL HOUR! Full panic mode — submission in 60 minutes!'
    });
    gameBus.emit('camera:impact', 'major');
    gameBus.emit(
      'toast:show',
      lang === 'hinglish'
        ? 'FINAL HOUR! Sab full panic mode mein hain!'
        : 'FINAL HOUR! Full panic mode across Room 204!'
    );
  }
}

function checkSurvivalCues(): void {
  const s = gameState.getState();
  const lang = s.language;

  // Hunger consequences
  if (s.player.hunger < 20 && s.lastHungerAlertAt - s.timeRemaining >= 25) {
    s.lastHungerAlertAt = s.timeRemaining;
    audioManager.playSfx('stomach_rumble');
    gameBus.emit('survival:cue', 'hunger_critical');
    gameBus.emit(
      'toast:show',
      lang === 'hinglish'
        ? 'Pet mein chuhe daud rahe hain! Kaam slow ho raha hai — kuch khao!'
        : 'Starving! Work efficiency dropped — eat something soon!'
    );
    pushPhoneMessage(
      'vibeManager',
      'group',
      {
        hinglish: 'Bro tera pet yahan tak gurr-gurr kar raha hai, Maggi ya Mess dekh le!',
        en: 'Bro I can hear your stomach from here, grab Maggi or hit the Mess!'
      },
      false
    );
  } else if (s.player.hunger < 35 && s.lastHungerAlertAt - s.timeRemaining >= 45) {
    s.lastHungerAlertAt = s.timeRemaining;
    audioManager.playSfx('stomach_rumble');
    gameBus.emit('survival:cue', 'hunger_low');
  }

  // Energy consequences
  if (s.player.energy < 20 && s.lastEnergyAlertAt - s.timeRemaining >= 25) {
    s.lastEnergyAlertAt = s.timeRemaining;
    gameBus.emit('survival:cue', 'energy_critical');
    gameBus.emit(
      'toast:show',
      lang === 'hinglish'
        ? 'Aankhein band ho rahi hain! Work speed kam ho gayi — thoda rest karo!'
        : 'Exhausted! Work efficiency dropped — take a quick nap or rest!'
    );
  } else if (s.player.energy < 35 && s.lastEnergyAlertAt - s.timeRemaining >= 45) {
    s.lastEnergyAlertAt = s.timeRemaining;
    gameBus.emit('survival:cue', 'energy_low');
  }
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

  // Visible center-screen time deduction notification (single authoritative emission)
  gameBus.emit('time:deducted', {
    fromClock,
    toClock,
    deltaMinutes: cost,
    label: reasonLabel ?? ''
  });

  if (cost >= 25) {
    gameBus.emit('camera:impact', cost >= 35 ? 'major' : 'soft');
  }

  // Balanced passive hunger & energy depletion tied directly to elapsed time
  if (cost >= 5) {
    s.player.hunger = clampMeter(s.player.hunger - Math.max(1, Math.round(cost * 0.22)));
    s.player.energy = clampMeter(s.player.energy - Math.max(1, Math.round(cost * 0.16)));
    if (s.player.hunger < 35 || s.player.energy < 35) {
      s.player.focus = clampMeter(s.player.focus - Math.round(cost * 0.08));
    }
  }

  // Check deadline urgency stage transitions (3h -> 2h -> 1h)
  const nextStage = computeUrgencyStage(s.timeRemaining);
  if (nextStage > s.urgencyStage) {
    s.urgencyStage = nextStage;
    gameBus.emit('urgency:changed', nextStage);
    if (nextStage === 1 || nextStage === 2 || nextStage === 3) {
      handleUrgencyTransition(nextStage);
    }
  }

  // Assigned teammates independently progress their tasks over in-game time (tuned for 8h sprint)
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
    const timeFactor = Math.min(1.6, cost / 30);
    const fitMultiplier =
      def.bestFit === tmId ? 1.5 : def.secondaryFit === tmId ? 1.15 : 0.75;
    const moodMultiplier =
      tm.mood === 'excited'
        ? 1.32
        : tm.mood === 'happy' || tm.mood === 'relaxed'
          ? 1.18
          : tm.mood === 'neutral'
            ? 1.0
            : tm.mood === 'annoyed'
              ? 0.68
              : 0.48;
    const coordBonus = 0.88 + (s.team.coordination / 100) * 0.36;

    const gain = Math.max(
      3,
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
  checkSurvivalCues();

  // Check run completion or deadline reached (strictly once)
  const allComplete = TASK_ORDER.every((id) => s.tasks[id].progress >= 100);
  if (allComplete || getOverallProjectCompletion() >= 100) {
    s.runStatus = 'submitted';
    gameState.clearSavedRun();
    gameBus.emit('run:ended', 'submitted');
  } else if (s.timeRemaining <= 0 && !s.deadlineTriggered) {
    s.deadlineTriggered = true;
    s.runStatus = 'deadline_missed';
    gameState.clearSavedRun();
    gameBus.emit('deadline:panic', undefined);
  } else {
    gameState.saveProgress();
    // Trigger the once-per-run Faculty Bomb when crossing <= 2h remaining
    if (s.timeRemaining <= 120 && !s.facultyBomb.triggered) {
      maybeTriggerFacultyBomb();
    }
  }

  gameBus.emit('state:changed', undefined);
}
