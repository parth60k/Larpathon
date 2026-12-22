import { getLocale } from '../data/locales';
import { audioManager } from '../game/audio/AudioManager';
import { gameBus } from '../game/events/GameBus';
import { gameState } from '../game/systems/GameState';
import { getOverallProjectCompletion } from '../game/systems/TaskSystem';

export class DeadlinePanicUI {
  private overlay: HTMLDivElement;
  private titleEl: HTMLHeadingElement;
  private subEl: HTMLParagraphElement;
  private reactionsEl: HTMLDivElement;
  private continueBtn: HTMLButtonElement;
  private isOpen = false;
  private autoTimer?: number;

  constructor(root: HTMLElement) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'disaster-overlay ui-interactive hidden';
    this.overlay.setAttribute('role', 'alertdialog');
    this.overlay.setAttribute('aria-modal', 'true');

    const card = document.createElement('div');
    card.className = 'disaster-card disaster-theme-faculty deadline-panic-card';

    const banner = document.createElement('div');
    banner.className = 'disaster-banner';
    const mark = document.createElement('span');
    mark.className = 'disaster-mark';
    mark.textContent = '9:00';
    const badge = document.createElement('div');
    badge.className = 'disaster-badge';
    badge.textContent = '09:00 AM · DEADLINE REACHED';
    banner.append(mark, badge);

    this.titleEl = document.createElement('h2');
    this.titleEl.className = 'disaster-title';

    this.subEl = document.createElement('p');
    this.subEl.className = 'disaster-desc';

    this.reactionsEl = document.createElement('div');
    this.reactionsEl.className = 'deadline-reactions-list';

    this.continueBtn = document.createElement('button');
    this.continueBtn.type = 'button';
    this.continueBtn.className = 'btn btn-primary';
    this.continueBtn.addEventListener('click', () => this.proceedToEnding());

    card.append(banner, this.titleEl, this.subEl, this.reactionsEl, this.continueBtn);
    this.overlay.appendChild(card);
    root.appendChild(this.overlay);

    gameBus.on('deadline:panic', () => this.open());
    gameBus.on('scene:title-ready', () => this.closeSilent());
    gameBus.on('scene:ending-ready', () => this.closeSilent());
  }

  private open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    const s = gameState.getState();
    const lang = s.language;
    const loc = getLocale(lang);
    const completion = getOverallProjectCompletion();

    audioManager.playSfx('deadline_warn');
    this.titleEl.textContent =
      lang === 'hinglish'
        ? 'SUBAH 9 BAJ GAYE — DEADLINE KHATAM!'
        : '9:00 AM — TIME IS UP!';
    this.subEl.textContent =
      lang === 'hinglish'
        ? `Project ${completion}% par ruk gaya. Room 204 mein full chaos mach gaya hai — ab seedha Classroom chalna padega.`
        : `The clock stopped at ${completion}% completion. Room 204 erupts as everyone grabs their bags for the classroom.`;

    // Contextual teammate reactions based on actual trust, mood, and project completion
    const gamerLine =
      completion >= 70
        ? lang === 'hinglish'
          ? '"ZIP upload ho rahi hai!! Wi-Fi mat todna koi, main submit daba raha hoon!"'
          : '"Uploading the ZIP right now!! Nobody breathe on the Wi-Fi, hitting submit!"'
        : s.teammates.gamer.trust < 55
          ? lang === 'hinglish'
            ? '"Main pehle hi bola tha backend mein time lagega! Mujhpe mat daalo sab!"'
            : '"I told you guys backend needed more time! Don\'t pin this on me!"'
          : lang === 'hinglish'
            ? '"Bhai localhost pe chal raha hai, bas pray karo lab mein crash na ho!"'
            : '"Bro it works on localhost, just pray it doesn\'t crash on the projector!"';

    const loverboyLine =
      s.tasks.presentation.progress >= 70
        ? lang === 'hinglish'
          ? '"Slides solid hain bhai, main intro mein prof ko charm kar lunga!"'
          : '"The slides look clean, I\'ll smooth-talk the panel during the intro!"'
        : lang === 'hinglish'
          ? '"Wait — slide 4 par abhi bhi Lorem Ipsum likha hai kya?! Oh no..."'
          : '"Wait — does slide 4 still say Lorem Ipsum?! Oh no..."';

    const vibeLine =
      s.team.morale >= 60
        ? lang === 'hinglish'
          ? '"Jo hoga dekha jayega squad! Kam se kam saath mein survive kiya!"'
          : '"Whatever happens, happens! At least we survived the night together!"'
        : lang === 'hinglish'
          ? '"Mera toh BP high ho gaya bhai, chalo bhaago classroom ki taraf!"'
          : '"My heart rate is 160 bpm, grab the pendrive and RUN to the classroom!"';

    const lines: Array<{ name: string; text: string }> = [
      { name: loc.characters.gamer.name, text: gamerLine },
      { name: loc.characters.loverboy.name, text: loverboyLine },
      { name: loc.characters.vibeManager.name, text: vibeLine }
    ];

    this.reactionsEl.innerHTML = '';
    for (const item of lines) {
      const row = document.createElement('div');
      row.className = 'deadline-reaction-row';
      const who = document.createElement('strong');
      who.textContent = `${item.name}: `;
      const txt = document.createElement('span');
      txt.textContent = item.text;
      row.append(who, txt);
      this.reactionsEl.appendChild(row);
    }

    this.continueBtn.textContent =
      lang === 'hinglish' ? 'Classroom Presentation Par Chalo →' : 'Head to Classroom Presentation →';

    this.overlay.classList.remove('hidden');

    if (this.autoTimer) window.clearTimeout(this.autoTimer);
    // Auto-advance after 6s so a player can never get stuck on deadline
    this.autoTimer = window.setTimeout(() => this.proceedToEnding(), 6000);
  }

  private proceedToEnding(): void {
    if (!this.isOpen) return;
    this.closeSilent();
    gameBus.emit('run:ended', 'deadline_missed');
  }

  private closeSilent(): void {
    if (this.autoTimer) {
      window.clearTimeout(this.autoTimer);
      this.autoTimer = undefined;
    }
    this.isOpen = false;
    this.overlay.classList.add('hidden');
  }
}
