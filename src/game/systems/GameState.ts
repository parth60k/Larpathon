import { loadSavedLanguage, saveLanguage, type Language, type TaskId, type TeammateId } from '../../data/locales';

export type LocationId = 'hostel' | 'mess' | 'chai' | 'terrace' | 'ending';
export type MoodId = 'happy' | 'neutral' | 'irritated' | 'burnt_out';
export type TaskStatus = 'locked' | 'available' | 'in_progress' | 'complete';
export type RunStatus = 'playing' | 'submitted' | 'deadline_missed';

export interface TeammateState {
  energy: number;
  trust: number;
  availability: 'available' | 'busy' | 'resting';
  mood: MoodId;
  assignedTaskId: TaskId | null;
}

export interface TaskState {
  progress: number;
  status: TaskStatus;
  assignedTo: TeammateId[];
}

export interface GameStateData {
  language: Language;
  currentLocation: LocationId;
  timeRemaining: number; // in minutes; 720 = 12h 00m
  runStatus: RunStatus;
  actionsTaken: number;
  lastEventActionIndex: number;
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
  teammates: Record<TeammateId, TeammateState>;
  tasks: Record<TaskId, TaskState>;
  talkedTo: Set<string>;
  seenEvents: string[];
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
      runStatus: 'playing',
      actionsTaken: 0,
      lastEventActionIndex: 0,
      player: {
        hunger: 75,
        energy: 82,
        focus: 85,
        stimulation: 55
      },
      team: {
        morale: 72,
        trust: 66,
        coordination: 56
      },
      teammates: {
        gamer: {
          energy: 80,
          trust: 65,
          availability: 'available',
          mood: 'neutral',
          assignedTaskId: null
        },
        loverboy: {
          energy: 78,
          trust: 68,
          availability: 'available',
          mood: 'happy',
          assignedTaskId: null
        },
        vibeManager: {
          energy: 85,
          trust: 72,
          availability: 'available',
          mood: 'happy',
          assignedTaskId: null
        }
      },
      tasks: {
        research: { progress: 15, status: 'in_progress', assignedTo: [] },
        backend: { progress: 0, status: 'locked', assignedTo: [] },
        frontend: { progress: 0, status: 'locked', assignedTo: [] },
        presentation: { progress: 10, status: 'in_progress', assignedTo: [] },
        integration: { progress: 0, status: 'locked', assignedTo: [] }
      },
      talkedTo: new Set<string>(),
      seenEvents: [],
      history: []
    };
  }

  public getState(): GameStateData {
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

  public addHistoryFlag(flag: string): void {
    if (!this.state.history.includes(flag)) {
      this.state.history.push(flag);
    }
  }

  public resetRun(): void {
    const currentLang = this.state.language;
    this.state = this.createInitialState(currentLang);
  }
}

export const gameState = new GameStateStore();
