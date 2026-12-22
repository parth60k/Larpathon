import { loadSavedLanguage, saveLanguage, type Language } from '../../data/locales';

export type LocationId = 'hostel' | 'mess' | 'chai' | 'terrace' | 'ending';

export interface GameStateData {
  language: Language;
  currentLocation: LocationId;
  timeRemaining: number;
  player: {
    hunger: number;
    energy: number;
    focus: number;
    stimulation: number;
  };
  team: {
    morale: number;
    trust: number;
    coordination: number;
  };
  teammates: Record<
    'gamer' | 'loverboy' | 'vibeManager',
    {
      energy: number;
      availability: 'available' | 'busy' | 'resting';
      mood: 'happy' | 'neutral' | 'irritated' | 'burnt_out';
    }
  >;
  talkedTo: Set<string>;
  history: string[];
}

export class GameStateStore {
  private state: GameStateData;

  constructor() {
    this.state = this.createInitialState(loadSavedLanguage());
  }

  private createInitialState(language: Language): GameStateData {
    return {
      language,
      currentLocation: 'hostel',
      timeRemaining: 720,
      player: {
        hunger: 75,
        energy: 80,
        focus: 85,
        stimulation: 50
      },
      team: {
        morale: 70,
        trust: 65,
        coordination: 50
      },
      teammates: {
        gamer: { energy: 80, availability: 'available', mood: 'neutral' },
        loverboy: { energy: 75, availability: 'available', mood: 'happy' },
        vibeManager: { energy: 85, availability: 'available', mood: 'happy' }
      },
      talkedTo: new Set<string>(),
      history: []
    };
  }

  public getState(): Readonly<GameStateData> {
    return this.state;
  }

  public getLanguage(): Language {
    return this.state.language;
  }

  public setLanguage(language: Language): void {
    this.state.language = language;
    saveLanguage(language);
  }

  public markTalkedTo(id: string): void {
    this.state.talkedTo.add(id);
  }

  public getTalkedTeammateCount(): number {
    let count = 0;
    for (const id of ['gamer', 'loverboy', 'vibeManager']) {
      if (this.state.talkedTo.has(id)) {
        count += 1;
      }
    }
    return count;
  }

  public resetRun(): void {
    const currentLang = this.state.language;
    this.state = this.createInitialState(currentLang);
  }
}

export const gameState = new GameStateStore();
