import { getLocale } from '../data/locales';
import { audioManager } from '../game/audio/AudioManager';
import { gameBus } from '../game/events/GameBus';
import { gameState } from '../game/systems/GameState';

type SequenceKind = 'eat' | 'sleep' | 'travel' | 'reels' | 'work' | 'stretch' | 'chai';

export class ActionCinematicUI {
  private overlay: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private titleEl: HTMLHeadingElement;
  private subtitleEl: HTMLParagraphElement;
  private progressFill: HTMLDivElement;
  private skipBtn: HTMLButtonElement;

  private running = false;
  private rafId?: number;
  private activeOnComplete?: () => void;

  constructor(root: HTMLElement) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'cinematic-overlay ui-interactive hidden';
    this.overlay.setAttribute('role', 'status');
    this.overlay.setAttribute('aria-live', 'polite');

    const frame = document.createElement('div');
    frame.className = 'cinematic-frame';

    this.canvas = document.createElement('canvas');
    this.canvas.width = 360;
    this.canvas.height = 190;
    this.canvas.className = 'cinematic-canvas';

    this.titleEl = document.createElement('h3');
    this.titleEl.className = 'cinematic-title';

    this.subtitleEl = document.createElement('p');
    this.subtitleEl.className = 'cinematic-sub';

    const track = document.createElement('div');
    track.className = 'cinematic-progress';
    this.progressFill = document.createElement('div');
    this.progressFill.className = 'cinematic-progress-fill';
    track.appendChild(this.progressFill);

    this.skipBtn = document.createElement('button');
    this.skipBtn.type = 'button';
    this.skipBtn.className = 'story-skip-btn';
    this.skipBtn.addEventListener('click', () => {
      this.skipBtn.blur();
      this.finishEarly();
    });

    frame.append(this.canvas, this.titleEl, this.subtitleEl, track, this.skipBtn);
    this.overlay.appendChild(frame);
    root.appendChild(this.overlay);

    gameBus.on('action:sequence', (payload) => {
      this.play(
        payload.kind,
        payload.title,
        payload.subtitle,
        payload.durationMs ?? (payload.kind === 'travel' ? 650 : 1750),
        payload.skippable ?? payload.kind !== 'travel',
        payload.onComplete
      );
    });
  }

  private finishEarly(): void {
    if (!this.running) return;
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    this.running = false;
    this.overlay.classList.add('hidden');
    const cb = this.activeOnComplete;
    this.activeOnComplete = undefined;
    cb?.();
  }

  private play(
    kind: SequenceKind,
    title: string,
    subtitle: string,
    durationMs: number,
    skippable: boolean,
    onComplete: () => void
  ): void {
    if (this.running) return;
    this.running = true;
    this.activeOnComplete = onComplete;

    if (kind === 'eat' || kind === 'chai') audioManager.playSfx('eat');
    else if (kind === 'sleep' || kind === 'stretch') audioManager.playSfx('sleep');
    else if (kind === 'reels') audioManager.playSfx('phone_ping');
    else audioManager.playSfx('ui_click');

    const t = getLocale(gameState.getLanguage());
    this.titleEl.textContent = title;
    this.subtitleEl.textContent = subtitle;
    this.skipBtn.textContent = t.activities.skipCinematicButton;
    this.skipBtn.classList.toggle('hidden', !skippable);
    this.progressFill.style.width = '0%';
    this.overlay.classList.remove('hidden');

    const start = performance.now();

    const tick = (now: number): void => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / durationMs);
      this.progressFill.style.width = `${Math.round(p * 100)}%`;
      this.drawFrame(kind, p);

      if (p < 1) {
        this.rafId = window.requestAnimationFrame(tick);
      } else {
        this.running = false;
        this.overlay.classList.add('hidden');
        const cb = this.activeOnComplete;
        this.activeOnComplete = undefined;
        cb?.();
      }
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  private drawFrame(kind: SequenceKind, progress: number): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const INK = '#2d221c';

    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (kind === 'eat') {
      ctx.fillStyle = '#efe0c4';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c98e5b';
      ctx.fillRect(0, 128, w, 62);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(w, 128);
      ctx.stroke();

      ctx.fillStyle = '#cedbe2';
      ctx.beginPath();
      ctx.ellipse(w / 2, 118, 86, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.stroke();

      const rem = Math.max(0.18, 1 - progress * 0.8);
      ctx.fillStyle = '#e6a832';
      ctx.beginPath();
      ctx.arc(w / 2 - 34, 108, 18 * rem, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8603c';
      ctx.beginPath();
      ctx.arc(w / 2 + 28, 108, 16 * rem, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.arc(w / 2, 128, 18 * rem, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(45, 34, 28, 0.35)';
      ctx.lineWidth = 2.2;
      for (let i = -1; i <= 1; i += 1) {
        const sx = w / 2 + i * 34;
        const drift = Math.sin(progress * Math.PI * 4 + i) * 7;
        const rise = (progress * 38) % 28;
        ctx.beginPath();
        ctx.moveTo(sx, 86 - rise);
        ctx.quadraticCurveTo(sx + drift, 66 - rise, sx - drift * 0.5, 48 - rise);
        ctx.stroke();
      }
    } else if (kind === 'sleep') {
      ctx.fillStyle = '#33293a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffe599';
      ctx.beginPath();
      ctx.arc(286, 52, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#33293a';
      ctx.beginPath();
      ctx.arc(294, 46, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff8eb';
      ctx.beginPath();
      ctx.arc(82, 66, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = INK;
      ctx.stroke();

      const angle = -Math.PI / 2 + progress * Math.PI * 1.5;
      ctx.beginPath();
      ctx.moveTo(82, 66);
      ctx.lineTo(82 + Math.cos(angle) * 22, 66 + Math.sin(angle) * 22);
      ctx.moveTo(82, 66);
      ctx.lineTo(82 + Math.cos(angle * 0.25) * 14, 66 + Math.sin(angle * 0.25) * 14);
      ctx.stroke();

      const breath = Math.sin(progress * Math.PI * 4) * 3;
      ctx.fillStyle = '#4a7f8c';
      ctx.beginPath();
      ctx.roundRect(42, 126 + breath, 276, 56, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f6cf6f';
      ctx.beginPath();
      ctx.roundRect(56, 114, 72, 34, 10);
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'reels') {
      // Glowing smartphone cycling through 3 funny college reels
      ctx.fillStyle = '#2d2438';
      ctx.fillRect(0, 0, w, h);

      // Phone frame in center
      ctx.fillStyle = '#1f242d';
      ctx.beginPath();
      ctx.roundRect(128, 18, 104, 154, 14);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff8eb';
      ctx.stroke();

      const reelIdx = Math.min(2, Math.floor(progress * 3));
      const reelColors = ['#d95d4c', '#e6a832', '#2e8695'];
      const reelLabels = ['3 AM DSA GRIND', 'MESS DAL REVIEW', 'CAT ON LAPTOP'];

      ctx.fillStyle = reelColors[reelIdx];
      ctx.beginPath();
      ctx.roundRect(136, 28, 88, 134, 8);
      ctx.fill();

      // Animated swipe bounce
      const bounce = Math.sin(progress * Math.PI * 6) * 4;
      ctx.fillStyle = '#fff8eb';
      ctx.beginPath();
      ctx.arc(180, 78 + bounce, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.font = 'bold 9px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(reelLabels[reelIdx], 180, 126);

      // Progress dots on side
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = i === reelIdx ? '#fff8eb' : 'rgba(255,248,235,0.35)';
        ctx.beginPath();
        ctx.arc(254, 72 + i * 18, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'work') {
      // Typing at glowing laptop -> code lines fill -> Build Passed
      ctx.fillStyle = '#efe0c4';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#b67b4b';
      ctx.fillRect(0, 146, w, 44);

      ctx.fillStyle = '#2e3744';
      ctx.beginPath();
      ctx.roundRect(78, 28, 204, 120, 10);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.fillStyle = '#1d2530';
      ctx.fillRect(90, 40, 180, 96);

      // Animated typing code lines
      const lines = Math.floor(progress * 6) + 1;
      for (let i = 0; i < lines; i += 1) {
        ctx.fillStyle = i === 5 ? '#4de1c1' : i % 2 === 0 ? '#88e0ef' : '#f6cf6f';
        ctx.fillRect(104, 52 + i * 13, 60 + ((i * 37) % 85), 6);
      }
    } else if (kind === 'chai') {
      // Warm evening cutting chai glass with rising aroma
      ctx.fillStyle = '#423330';
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w / 2, 110, 8, w / 2, 110, 120);
      glow.addColorStop(0, 'rgba(255, 198, 102, 0.35)');
      glow.addColorStop(1, 'rgba(255, 198, 102, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#c97b38';
      ctx.beginPath();
      ctx.roundRect(148, 72, 64, 86, 10);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = '#fff5e4';
      ctx.fillRect(156, 80, 48, 14);

      ctx.strokeStyle = 'rgba(255, 245, 224, 0.65)';
      ctx.lineWidth = 2.4;
      for (let i = -1; i <= 1; i += 1) {
        const sx = 180 + i * 16;
        const rise = (progress * 32) % 24;
        ctx.beginPath();
        ctx.moveTo(sx, 68 - rise);
        ctx.quadraticCurveTo(sx + 6, 52 - rise, sx - 4, 38 - rise);
        ctx.stroke();
      }
    } else if (kind === 'stretch') {
      // Character stretching arms up and relaxing
      ctx.fillStyle = '#f2e3c8';
      ctx.fillRect(0, 0, w, h);
      const reach = Math.sin(progress * Math.PI) * 18;
      ctx.fillStyle = '#2e8695';
      ctx.beginPath();
      ctx.roundRect(154, 92 - reach * 0.25, 52, 66, 14);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      // Raised arms
      ctx.beginPath();
      ctx.moveTo(156, 104);
      ctx.lineTo(132, 64 - reach);
      ctx.moveTo(204, 104);
      ctx.lineTo(228, 64 - reach);
      ctx.stroke();
      // Head
      ctx.fillStyle = '#d89b6c';
      ctx.beginPath();
      ctx.arc(180, 74 - reach * 0.2, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Campus walk transition
      ctx.fillStyle = '#e8d4b3';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c8ab82';
      ctx.fillRect(0, 112, w, 44);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 112);
      ctx.lineTo(w, 112);
      ctx.moveTo(0, 156);
      ctx.lineTo(w, 156);
      ctx.stroke();

      const walkerX = 56 + progress * (w - 112);
      const bob = Math.abs(Math.sin(progress * Math.PI * 6)) * 6;
      ctx.fillStyle = '#2e8695';
      ctx.beginPath();
      ctx.roundRect(walkerX - 14, 82 - bob, 28, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d89b6c';
      ctx.beginPath();
      ctx.arc(walkerX, 68 - bob, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  public destroy(): void {
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
  }
}
