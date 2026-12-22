import type { EndingId } from '../systems/EndingSystem';

export type TrackId =
  | 'title'
  | 'intro'
  | 'hostel'
  | 'mess'
  | 'chai'
  | 'terrace'
  | 'classroom'
  | 'none';

export type SfxId =
  | 'ui_click'
  | 'dialogue_choice'
  | 'task_complete'
  | 'phone_ping'
  | 'eat'
  | 'sleep'
  | 'deadline_warn'
  | 'grade_stamp'
  | 'stomach_rumble'
  | 'transition_whoosh';

export interface AudioSettings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
}

const STORAGE_KEY = 'group-project-exe:audio';

interface TrackPreset {
  bpm: number;
  chords: number[][]; // MIDI note numbers
  melody: number[];
  bass: number[];
  waveform: OscillatorType;
  softPercussion: boolean;
  indianPulse: boolean;
}

const TRACK_PRESETS: Record<Exclude<TrackId, 'none'>, TrackPreset> = {
  title: {
    bpm: 74,
    chords: [
      [53, 57, 60, 64], // Fmaj7
      [50, 53, 57, 60], // Dm7
      [46, 50, 53, 57], // Bbmaj7
      [48, 52, 55, 60] // C6
    ],
    melody: [69, 72, 74, 72, 69, 65, 67, 69],
    bass: [41, 38, 34, 36],
    waveform: 'triangle',
    softPercussion: false,
    indianPulse: false
  },
  intro: {
    bpm: 68,
    chords: [
      [48, 55, 59, 64], // Cmaj7
      [45, 52, 57, 60], // Am7
      [41, 48, 53, 57], // Fmaj7
      [43, 50, 55, 59] // G6
    ],
    melody: [64, 67, 71, 69, 67, 64, 62, 60],
    bass: [36, 33, 29, 31],
    waveform: 'sine',
    softPercussion: false,
    indianPulse: false
  },
  hostel: {
    bpm: 80,
    chords: [
      [50, 53, 57, 60], // Dm7
      [55, 59, 62, 65], // G7
      [48, 52, 55, 59], // Cmaj7
      [45, 48, 52, 55] // Am7
    ],
    melody: [65, 69, 67, 64, 60, 62, 64, 67],
    bass: [38, 43, 36, 33],
    waveform: 'triangle',
    softPercussion: true,
    indianPulse: false
  },
  mess: {
    bpm: 108,
    chords: [
      [53, 57, 60, 65], // F
      [55, 59, 62, 67], // G
      [52, 55, 59, 64], // Em
      [57, 60, 64, 69] // Am
    ],
    melody: [72, 74, 76, 72, 69, 71, 72, 67],
    bass: [41, 43, 40, 45],
    waveform: 'triangle',
    softPercussion: true,
    indianPulse: false
  },
  chai: {
    bpm: 90,
    chords: [
      [50, 54, 57, 62], // D
      [48, 52, 55, 60], // C
      [47, 50, 55, 59], // G/B
      [45, 50, 54, 57] // D/A
    ],
    melody: [69, 71, 74, 71, 69, 66, 64, 62],
    bass: [38, 36, 35, 33],
    waveform: 'triangle',
    softPercussion: false,
    indianPulse: true
  },
  terrace: {
    bpm: 62,
    chords: [
      [52, 56, 59, 63], // Emaj7
      [49, 52, 56, 59], // C#m7
      [45, 49, 52, 56], // Amaj7
      [47, 51, 54, 59] // B6
    ],
    melody: [68, 71, 73, 71, 68, 64, 66, 68],
    bass: [40, 37, 33, 35],
    waveform: 'sine',
    softPercussion: false,
    indianPulse: false
  },
  classroom: {
    bpm: 84,
    chords: [
      [45, 48, 52, 57], // Am
      [41, 45, 48, 53], // F
      [43, 47, 50, 55], // G
      [45, 48, 52, 55] // Am7
    ],
    melody: [64, 65, 64, 60, 62, 64, 62, 57],
    bass: [33, 29, 31, 33],
    waveform: 'triangle',
    softPercussion: false,
    indianPulse: false
  }
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class AudioManagerImpl {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceNode: AudioBufferSourceNode | null = null;

  private settings: AudioSettings;
  private currentTrack: TrackId = 'none';
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private tenseMode = false;
  private urgencyLevel: 0 | 1 | 2 = 0;
  private unlocked = false;
  private listeners = new Set<(settings: AudioSettings) => void>();

  constructor() {
    this.settings = this.loadSettings();
    this.attachUnlockHooks();
  }

  private loadSettings(): AudioSettings {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as Partial<AudioSettings>;
        return {
          masterVolume: typeof p.masterVolume === 'number' ? p.masterVolume : 0.75,
          musicVolume: typeof p.musicVolume === 'number' ? p.musicVolume : 0.65,
          sfxVolume: typeof p.sfxVolume === 'number' ? p.sfxVolume : 0.75,
          muted: Boolean(p.muted)
        };
      }
    } catch {
      // ignore storage errors
    }
    return { masterVolume: 0.75, musicVolume: 0.65, sfxVolume: 0.75, muted: false };
  }

  private saveSettings(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore storage errors
    }
  }

  private attachUnlockHooks(): void {
    const unlock = (): void => {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      if (this.currentTrack !== 'none' && this.stepTimer === null) {
        this.startSequencer(this.currentTrack);
        this.startAmbience(this.currentTrack);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private ensureContext(): boolean {
    if (this.ctx) return true;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.ambienceGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
      return true;
    } catch {
      return false;
    }
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain || !this.ambienceGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const master = this.settings.muted ? 0 : this.settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.04);
    this.musicGain.gain.setTargetAtTime(this.settings.musicVolume * 0.42, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume * 0.55, now, 0.04);
    this.ambienceGain.gain.setTargetAtTime(this.settings.sfxVolume * 0.09, now, 0.12);
  }

  public getSettings(): Readonly<AudioSettings> {
    return { ...this.settings };
  }

  public onSettingsChange(cb: (settings: AudioSettings) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emitSettings(): void {
    const snap = this.getSettings();
    for (const cb of this.listeners) cb(snap);
  }

  public setSettings(partial: Partial<AudioSettings>): void {
    this.settings = {
      masterVolume: Math.max(0, Math.min(1, partial.masterVolume ?? this.settings.masterVolume)),
      musicVolume: Math.max(0, Math.min(1, partial.musicVolume ?? this.settings.musicVolume)),
      sfxVolume: Math.max(0, Math.min(1, partial.sfxVolume ?? this.settings.sfxVolume)),
      muted: partial.muted ?? this.settings.muted
    };
    this.saveSettings();
    this.applyVolumes();
    this.emitSettings();
  }

  public toggleMute(): boolean {
    this.setSettings({ muted: !this.settings.muted });
    return this.settings.muted;
  }

  public setDeadlineUrgency(urgent: boolean, level: 0 | 1 | 2 = urgent ? 1 : 0): void {
    const nextLevel: 0 | 1 | 2 = urgent ? (level || 1) : 0;
    if (this.tenseMode === urgent && this.urgencyLevel === nextLevel) return;
    this.tenseMode = urgent;
    this.urgencyLevel = nextLevel;
    if (this.currentTrack !== 'none' && this.unlocked) {
      this.startSequencer(this.currentTrack);
    }
  }

  public playTrack(track: TrackId): void {
    if (this.currentTrack === track && this.stepTimer !== null) return;
    this.currentTrack = track;

    if (track === 'none') {
      this.stopSequencer();
      this.stopAmbience();
      return;
    }

    if (!this.unlocked) return;
    if (!this.ensureContext()) return;

    // Smooth crossfade out -> switch -> ramp back in
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(0.001, now, 0.12);
      window.setTimeout(() => {
        if (this.currentTrack !== track) return;
        this.startSequencer(track);
        this.startAmbience(track);
        if (this.ctx && this.musicGain) {
          this.musicGain.gain.setTargetAtTime(
            this.settings.musicVolume * 0.42,
            this.ctx.currentTime,
            0.25
          );
        }
      }, 180);
    }
  }

  private stopSequencer(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private startSequencer(track: Exclude<TrackId, 'none'>): void {
    this.stopSequencer();
    const preset = TRACK_PRESETS[track];
    this.stepIndex = 0;

    const urgencyBpmBoost =
      track === 'hostel' || track === 'mess' || track === 'chai'
        ? this.urgencyLevel === 2
          ? 20
          : this.urgencyLevel === 1
            ? 10
            : 0
        : 0;
    const effectiveBpm = preset.bpm + urgencyBpmBoost;
    const stepMs = Math.round((60000 / effectiveBpm) / 2); // eighth-note pulse

    const tick = (): void => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const step = this.stepIndex % 16;
      const chordIdx = Math.floor(step / 4) % preset.chords.length;

      // Chord pad on beat 1 of each bar
      if (step % 4 === 0) {
        const chord = preset.chords[chordIdx];
        for (const midi of chord) {
          this.playNote(midiToFreq(midi), now, (stepMs * 3.8) / 1000, 0.085, preset.waveform);
        }
        const bassMidi = preset.bass[chordIdx];
        this.playNote(midiToFreq(bassMidi), now, (stepMs * 3.5) / 1000, 0.14, 'sine');
      }

      // Gentle melodic pluck on even eighth notes
      if (step % 2 === 0) {
        const melMidi = preset.melody[(step / 2) % preset.melody.length];
        if ((step + chordIdx) % 3 !== 0) {
          this.playNote(midiToFreq(melMidi), now, (stepMs * 1.6) / 1000, 0.065, 'sine');
        }
      }

      // Soft lo-fi beat (Hostel / Mess)
      if (preset.softPercussion) {
        if (step % 4 === 0) this.playSoftKick(now);
        if (step % 4 === 2) this.playSoftHat(now);
      }

      // Subtle Indian tabla-inspired pitched pulse (Chai Tapri)
      if (preset.indianPulse) {
        if (step % 4 === 0) this.playTablaPulse(now, 146, 0.11);
        if (step % 4 === 2) this.playTablaPulse(now, 293, 0.06);
        if (step % 4 === 3) this.playTablaPulse(now, 220, 0.05);
      }

      this.stepIndex = (this.stepIndex + 1) % 64;
    };

    tick();
    this.stepTimer = window.setInterval(tick, stepMs);
  }

  private playNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.tenseMode ? 1800 : 1250, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private playSoftKick(startTime: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.11);
    gain.gain.setValueAtTime(0.14, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + 0.14);
  }

  private playSoftHat(startTime: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(5200, startTime);
    gain.gain.setValueAtTime(0.025, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + 0.035);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + 0.04);
  }

  private playTablaPulse(startTime: number, pitch: number, volume: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 1.18, startTime);
    osc.frequency.exponentialRampToValueAtTime(pitch, startTime + 0.09);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.14);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + 0.15);
  }

  private stopAmbience(): void {
    if (this.ambienceNode) {
      try {
        this.ambienceNode.stop();
        this.ambienceNode.disconnect();
      } catch {
        // ignore
      }
      this.ambienceNode = null;
    }
  }

  private startAmbience(track: Exclude<TrackId, 'none'>): void {
    this.stopAmbience();
    if (!this.ctx || !this.ambienceGain) return;
    if (track === 'title' || track === 'intro') return;

    // Gentle filtered pink-ish noise buffer (fan hum / terrace breeze / canteen air / projector hum)
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 1.8;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value =
      track === 'hostel'
        ? 180 // soft ceiling fan hum
        : track === 'terrace'
          ? 420 // gentle evening wind
          : track === 'chai'
            ? 620 // kettle steam & street air
            : track === 'mess'
              ? 520 // canteen room tone
              : 240; // classroom projector hum
    filter.Q.value = track === 'terrace' ? 0.9 : 1.6;

    src.connect(filter);
    filter.connect(this.ambienceGain);
    src.start();
    this.ambienceNode = src;
  }

  public playEndingResolution(endingId: EndingId): void {
    if (!this.unlocked || !this.ensureContext() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const chord =
      endingId === 'absolute_cinema'
        ? [60, 64, 67, 71, 74] // joyful Cmaj9
        : endingId === 'barely_submitted'
          ? [57, 60, 64, 67] // warm relieved Am7
          : endingId === 'chai_fellowship'
            ? [53, 57, 60, 64] // nostalgic Fmaj7
            : [55, 52, 49, 45]; // playful descending cadence

    chord.forEach((midi, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.11;
      osc.frequency.setValueAtTime(midiToFreq(midi), t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  public playSfx(id: SfxId): void {
    if (!this.unlocked || this.settings.muted) return;
    if (!this.ensureContext() || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') return;

    const now = this.ctx.currentTime;
    const tone = (freq: number, dur: number, vol: number, type: OscillatorType, delay = 0): void => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (id) {
      case 'ui_click':
        tone(520, 0.055, 0.14, 'triangle');
        break;
      case 'dialogue_choice':
        tone(440, 0.07, 0.14, 'sine');
        tone(587, 0.09, 0.12, 'sine', 0.05);
        break;
      case 'task_complete':
        tone(523, 0.14, 0.18, 'triangle', 0);
        tone(659, 0.14, 0.18, 'triangle', 0.09);
        tone(784, 0.28, 0.2, 'triangle', 0.18);
        break;
      case 'phone_ping':
        tone(880, 0.07, 0.12, 'sine', 0);
        tone(1174, 0.1, 0.11, 'sine', 0.07);
        break;
      case 'eat':
        tone(340, 0.08, 0.12, 'triangle', 0);
        tone(420, 0.08, 0.11, 'triangle', 0.12);
        break;
      case 'sleep':
        tone(392, 0.22, 0.12, 'sine', 0);
        tone(330, 0.3, 0.11, 'sine', 0.18);
        break;
      case 'deadline_warn':
        tone(311, 0.14, 0.16, 'triangle', 0);
        tone(293, 0.2, 0.16, 'triangle', 0.16);
        break;
      case 'grade_stamp':
        tone(140, 0.16, 0.28, 'sine', 0);
        tone(440, 0.22, 0.14, 'triangle', 0.05);
        break;
      case 'stomach_rumble':
        tone(110, 0.16, 0.15, 'sine', 0);
        tone(92, 0.2, 0.14, 'triangle', 0.12);
        break;
      case 'transition_whoosh':
        tone(220, 0.18, 0.08, 'sine', 0);
        tone(310, 0.22, 0.07, 'sine', 0.08);
        break;
    }
  }
}

export const audioManager = new AudioManagerImpl();
