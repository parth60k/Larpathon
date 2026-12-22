import type Phaser from 'phaser';
import type { Language } from '../data/locales';
import { audioManager } from '../game/audio/AudioManager';
import { gameState, type LocationId } from '../game/systems/GameState';

const LOCATION_TITLES: Record<
  Exclude<LocationId, 'ending'>,
  { title: string; sub: Record<Language, string> }
> = {
  hostel: {
    title: 'ROOM 204',
    sub: { hinglish: 'Boys Hostel · Wing B', en: 'Boys Hostel · Wing B' }
  },
  mess: {
    title: 'THE MESS',
    sub: { hinglish: 'Garma-Garam Thali & Chaos', en: 'Canteen Hall & Late Meals' }
  },
  chai: {
    title: 'CHAI TAPRI',
    sub: { hinglish: 'Cutting Chai & Deep Talks', en: 'Roadside Stall & Gossip' }
  },
  terrace: {
    title: 'THE TERRACE',
    sub: { hinglish: 'Cool Breeze & Perspective', en: 'Hostel Rooftop & Sunset' }
  }
};

class LocationTransitionManager {
  private overlay: HTMLDivElement | null = null;
  private titleEl: HTMLDivElement | null = null;
  private subEl: HTMLDivElement | null = null;
  private inProgress = false;
  private failsafeTimer?: number;

  public mount(root: HTMLElement): void {
    if (this.overlay) return;
    this.overlay = document.createElement('div');
    this.overlay.className = 'loc-transition-overlay hidden';
    this.overlay.setAttribute('aria-live', 'polite');

    const card = document.createElement('div');
    card.className = 'loc-transition-card';

    const ruleTop = document.createElement('div');
    ruleTop.className = 'loc-transition-rule';

    this.titleEl = document.createElement('div');
    this.titleEl.className = 'loc-transition-title';

    this.subEl = document.createElement('div');
    this.subEl.className = 'loc-transition-sub';

    const ruleBot = document.createElement('div');
    ruleBot.className = 'loc-transition-rule';

    card.append(ruleTop, this.titleEl, this.subEl, ruleBot);
    this.overlay.appendChild(card);
    root.appendChild(this.overlay);
  }

  public isTransitioning(): boolean {
    return this.inProgress;
  }

  public transitionTo(
    scene: Phaser.Scene,
    targetSceneKey: string,
    destLocation: Exclude<LocationId, 'ending'>,
    onBeforeSwitch?: () => void
  ): void {
    if (this.inProgress) return;
    this.inProgress = true;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const lang = gameState.getLanguage();
    const meta = LOCATION_TITLES[destLocation];

    if (this.titleEl) this.titleEl.textContent = meta.title;
    if (this.subEl) this.subEl.textContent = meta.sub[lang];

    audioManager.playSfx('transition_whoosh');

    if (this.failsafeTimer) window.clearTimeout(this.failsafeTimer);
    this.failsafeTimer = window.setTimeout(() => {
      this.inProgress = false;
      this.overlay?.classList.add('hidden');
      this.overlay?.classList.remove('entering', 'leaving');
    }, 1800);

    if (reducedMotion || !this.overlay) {
      onBeforeSwitch?.();
      if (gameState.getState().runStatus === 'playing') {
        scene.scene.start(targetSceneKey);
      }
      this.inProgress = false;
      return;
    }

    // Phase 1: Departure zoom + blur/fade in with location title
    const cam = scene.cameras?.main;
    if (cam && scene.tweens) {
      scene.tweens.add({
        targets: cam,
        zoom: cam.zoom * 1.07,
        duration: 280,
        ease: 'Sine.easeInOut'
      });
    }

    this.overlay.classList.remove('hidden', 'leaving');
    this.overlay.classList.add('entering');

    window.setTimeout(() => {
      onBeforeSwitch?.();
      // Only switch location if travel time didn't trigger deadline/ending
      if (gameState.getState().runStatus === 'playing') {
        scene.scene.start(targetSceneKey);
      }

      // Phase 2: Sharpen & settle into incoming location
      window.setTimeout(() => {
        if (!this.overlay) return;
        this.overlay.classList.remove('entering');
        this.overlay.classList.add('leaving');
        window.setTimeout(() => {
          this.overlay?.classList.add('hidden');
          this.overlay?.classList.remove('leaving');
          this.inProgress = false;
          if (this.failsafeTimer) {
            window.clearTimeout(this.failsafeTimer);
            this.failsafeTimer = undefined;
          }
        }, 320);
      }, 240);
    }, 310);
  }
}

export const locationTransition = new LocationTransitionManager();
