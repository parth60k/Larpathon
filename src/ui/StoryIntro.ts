import { getLocale } from '../data/locales';
import { audioManager } from '../game/audio/AudioManager';
import { gameBus } from '../game/events/GameBus';
import { TitleScene } from '../game/scenes/TitleScene';
import { gameState } from '../game/systems/GameState';

export class StoryIntroUI {
  private overlay: HTMLDivElement;
  private chapterEl: HTMLSpanElement;
  private skipBtnEl: HTMLButtonElement;
  private artCanvas: HTMLCanvasElement;
  private headingEl: HTMLHeadingElement;
  private bodyEl: HTMLParagraphElement;
  private quoteEl: HTMLQuoteElement;
  private backBtnEl: HTMLButtonElement;
  private nextBtnEl: HTMLButtonElement;

  private active = false;
  private pageIndex = 0;
  private replayMode = false;

  constructor(root: HTMLElement) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'story-intro-overlay ui-interactive hidden';

    const book = document.createElement('article');
    book.className = 'story-book';
    book.setAttribute('role', 'dialog');
    book.setAttribute('aria-modal', 'true');

    const topRow = document.createElement('div');
    topRow.className = 'story-book-top';
    this.chapterEl = document.createElement('span');
    this.chapterEl.className = 'editorial-kicker';
    this.skipBtnEl = document.createElement('button');
    this.skipBtnEl.type = 'button';
    this.skipBtnEl.className = 'story-skip-btn';
    this.skipBtnEl.addEventListener('click', () => {
      this.skipBtnEl.blur();
      this.finish();
    });
    topRow.append(this.chapterEl, this.skipBtnEl);

    const spread = document.createElement('div');
    spread.className = 'story-spread';

    const artWrap = document.createElement('div');
    artWrap.className = 'story-art-frame';
    this.artCanvas = document.createElement('canvas');
    this.artCanvas.width = 360;
    this.artCanvas.height = 240;
    artWrap.appendChild(this.artCanvas);

    const textCol = document.createElement('div');
    textCol.className = 'story-text-col';
    this.headingEl = document.createElement('h2');
    this.headingEl.className = 'story-heading';
    this.bodyEl = document.createElement('p');
    this.bodyEl.className = 'story-body';
    this.quoteEl = document.createElement('blockquote');
    this.quoteEl.className = 'story-quote';
    textCol.append(this.headingEl, this.bodyEl, this.quoteEl);

    spread.append(artWrap, textCol);

    const footer = document.createElement('div');
    footer.className = 'story-footer';

    this.backBtnEl = document.createElement('button');
    this.backBtnEl.type = 'button';
    this.backBtnEl.className = 'btn btn-sm';
    this.backBtnEl.addEventListener('click', () => {
      this.backBtnEl.blur();
      if (this.pageIndex > 0) {
        this.pageIndex -= 1;
        this.render();
      }
    });

    this.nextBtnEl = document.createElement('button');
    this.nextBtnEl.type = 'button';
    this.nextBtnEl.className = 'btn btn-primary';
    this.nextBtnEl.addEventListener('click', () => {
      this.nextBtnEl.blur();
      this.next();
    });

    footer.append(this.backBtnEl, this.nextBtnEl);

    book.append(topRow, spread, footer);
    this.overlay.appendChild(book);
    root.appendChild(this.overlay);

    this.bindEvents();
  }

  private bindEvents(): void {
    gameBus.on('ui:new-game', () => {
      this.open(false);
    });

    gameBus.on('ui:replay-intro', () => {
      this.open(true);
    });

    gameBus.on('language:changed', () => {
      if (this.active) this.render();
    });

    window.addEventListener('keydown', (event) => {
      if (!this.active || event.repeat) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        this.finish();
      } else if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.next();
      } else if (event.key === 'ArrowLeft' && this.pageIndex > 0) {
        event.preventDefault();
        this.pageIndex -= 1;
        this.render();
      }
    });
  }

  public open(isReplay: boolean): void {
    this.active = true;
    this.replayMode = isReplay;
    this.pageIndex = 0;
    this.overlay.classList.remove('hidden');
    audioManager.playTrack('intro');
    this.render();
  }

  private next(): void {
    const pages = getLocale(gameState.getLanguage()).intro.pages;
    if (this.pageIndex + 1 < pages.length) {
      this.pageIndex += 1;
      this.render();
    } else {
      this.finish();
    }
  }

  private finish(): void {
    if (!this.active) return;
    this.active = false;
    this.overlay.classList.add('hidden');
    gameState.markIntroSeen();
    if (!this.replayMode) {
      TitleScene.requestStartBeforeReady('new');
      gameBus.emit('ui:intro-complete', undefined);
    } else {
      gameBus.emit('ui:close-settings', undefined);
    }
  }

  private drawIllustration(kind: 'assignment' | 'squad' | 'clock' | 'classroom'): void {
    const ctx = this.artCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.artCanvas.width;
    const h = this.artCanvas.height;
    const INK = '#2d221c';

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#efe0c4';
    ctx.fillRect(0, 0, w, h);

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (kind === 'assignment') {
      // Desk, glowing laptop & "30 MARKS / 9:00 AM" notice sheet
      ctx.fillStyle = '#bd7f4c';
      ctx.fillRect(0, 165, w, 75);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 165);
      ctx.lineTo(w, 165);
      ctx.stroke();

      // Notice paper
      ctx.fillStyle = '#fff9ec';
      ctx.fillRect(36, 36, 126, 110);
      ctx.strokeRect(36, 36, 126, 110);
      ctx.fillStyle = '#d95d4c';
      ctx.fillRect(48, 52, 74, 14);
      ctx.fillStyle = '#8b7a6c';
      ctx.fillRect(48, 78, 96, 6);
      ctx.fillRect(48, 94, 84, 6);
      ctx.fillRect(48, 110, 92, 6);

      // Laptop
      ctx.fillStyle = '#333c48';
      ctx.fillRect(194, 92, 126, 78);
      ctx.strokeRect(194, 92, 126, 78);
      ctx.fillStyle = '#88e0ef';
      ctx.fillRect(204, 102, 106, 52);
    } else if (kind === 'squad') {
      // Four distinct stylized portraits side-by-side
      const colors = ['#2e8695', '#7a52b8', '#d95d54', '#e59a38'];
      const xs = [64, 142, 220, 298];
      for (let i = 0; i < 4; i += 1) {
        const cx = xs[i];
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.roundRect(cx - 24, 126, 48, 72, 12);
        ctx.fill();
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = INK;
        ctx.stroke();

        ctx.fillStyle = '#d89b6c';
        ctx.beginPath();
        ctx.arc(cx, 98, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#261b16';
        ctx.beginPath();
        ctx.arc(cx, 92, 22, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (kind === 'clock') {
      // Sunset window + ticking hostel wall clock + steaming chai
      ctx.fillStyle = '#f6a962';
      ctx.fillRect(0, 0, w, 120);
      ctx.fillStyle = '#e8d4b3';
      ctx.fillRect(0, 120, w, 120);

      // Clock
      ctx.fillStyle = '#fff8eb';
      ctx.beginPath();
      ctx.arc(116, 112, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(116, 112);
      ctx.lineTo(116, 74);
      ctx.moveTo(116, 112);
      ctx.lineTo(148, 124);
      ctx.stroke();

      // Cutting chai glass
      ctx.fillStyle = '#c97b38';
      ctx.beginPath();
      ctx.roundRect(236, 112, 46, 62, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5e4';
      ctx.fillRect(244, 120, 30, 14);
    } else {
      // Classroom chalkboard & projector screen
      ctx.fillStyle = '#314b3e';
      ctx.fillRect(30, 30, 300, 130);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = INK;
      ctx.strokeRect(30, 30, 300, 130);

      ctx.fillStyle = '#fff8eb';
      ctx.fillRect(102, 44, 156, 98);
      ctx.strokeRect(102, 44, 156, 98);

      ctx.fillStyle = '#2a7b88';
      ctx.fillRect(122, 68, 76, 12);
      ctx.fillStyle = '#d95d4c';
      ctx.fillRect(122, 92, 112, 10);
      ctx.fillStyle = '#e6a832';
      ctx.fillRect(122, 112, 90, 10);
    }
  }

  private render(): void {
    const t = getLocale(gameState.getLanguage());
    const page = t.intro.pages[this.pageIndex];
    if (!page) return;

    this.chapterEl.textContent = page.chapter;
    this.skipBtnEl.textContent = t.intro.skipButton;
    this.headingEl.textContent = page.heading;
    this.bodyEl.textContent = page.body;
    this.quoteEl.textContent = page.quote;

    this.backBtnEl.textContent = t.intro.backButton;
    this.backBtnEl.style.visibility = this.pageIndex > 0 ? 'visible' : 'hidden';

    const isLast = this.pageIndex + 1 >= t.intro.pages.length;
    this.nextBtnEl.textContent = isLast
      ? this.replayMode
        ? t.activities.closeButton
        : t.intro.enterRoomButton
      : t.intro.nextButton;

    this.drawIllustration(page.visual);
  }
}
