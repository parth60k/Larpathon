import { gameBus } from '../game/events/GameBus';

export class ActionCinematicUI {
  private overlay: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private titleEl: HTMLHeadingElement;
  private subtitleEl: HTMLParagraphElement;
  private progressFill: HTMLDivElement;

  private running = false;
  private rafId?: number;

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

    frame.append(this.canvas, this.titleEl, this.subtitleEl, track);
    this.overlay.appendChild(frame);
    root.appendChild(this.overlay);

    gameBus.on('action:sequence', (payload) => {
      this.play(
        payload.kind,
        payload.title,
        payload.subtitle,
        payload.durationMs ?? (payload.kind === 'travel' ? 750 : 1900),
        payload.onComplete
      );
    });
  }

  private play(
    kind: 'eat' | 'sleep' | 'travel',
    title: string,
    subtitle: string,
    durationMs: number,
    onComplete: () => void
  ): void {
    if (this.running) return;
    this.running = true;

    this.titleEl.textContent = title;
    this.subtitleEl.textContent = subtitle;
    this.progressFill.style.width = '0%';
    this.overlay.classList.remove('hidden');

    const start = performance.now();

    const tick = (now: number): void => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      this.progressFill.style.width = `${Math.round(t * 100)}%`;
      this.drawFrame(kind, t);

      if (t < 1) {
        this.rafId = window.requestAnimationFrame(tick);
      } else {
        this.running = false;
        this.overlay.classList.add('hidden');
        onComplete();
      }
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  private drawFrame(kind: 'eat' | 'sleep' | 'travel', progress: number): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const INK = '#2d221c';

    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (kind === 'eat') {
      // Warm illustrated eating sequence: steel thali + rising steam + shrinking food portions
      ctx.fillStyle = '#efe0c4';
      ctx.fillRect(0, 0, w, h);

      // Table edge
      ctx.fillStyle = '#c98e5b';
      ctx.fillRect(0, 128, w, 62);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(w, 128);
      ctx.stroke();

      // Stainless steel thali
      ctx.fillStyle = '#cedbe2';
      ctx.beginPath();
      ctx.ellipse(w / 2, 118, 86, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Dal & sabzi katoris depleting smoothly as player eats
      const remaining = Math.max(0.18, 1 - progress * 0.8);
      ctx.fillStyle = '#e6a832';
      ctx.beginPath();
      ctx.arc(w / 2 - 34, 108, 18 * remaining, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8603c';
      ctx.beginPath();
      ctx.arc(w / 2 + 28, 108, 16 * remaining, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.arc(w / 2, 128, 18 * remaining, 0, Math.PI * 2);
      ctx.fill();

      // Rising warm steam lines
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
      // Warm evening-to-night sleep transition with advancing clock & gentle pillow
      ctx.fillStyle = '#33293a';
      ctx.fillRect(0, 0, w, h);

      // Soft night window moon glow
      ctx.fillStyle = '#ffe599';
      ctx.beginPath();
      ctx.arc(286, 52, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#33293a';
      ctx.beginPath();
      ctx.arc(294, 46, 18, 0, Math.PI * 2);
      ctx.fill();

      // Advancing hostel clock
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

      // Cozy hostel blanket & pillow gently rising/falling with breath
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
    } else {
      // Campus walk transition: warm path + animated footsteps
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
