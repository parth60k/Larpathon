import { loadSavedLanguage, saveLanguage, type Language, type TaskId, type TeammateId } from '../../data/locales';
import type { FacultyBombId } from '../../data/events/facultyBombs';
import type { QuestId } from '../../data/quests/sideQuests';

export type LocationId = 'hostel' | 'mess' | 'chai' | 'terrace' | 'ending';
export type MoodId =
  | 'happy'
  | 'relaxed'
  | 'neutral'
  | 'annoyed'
  | 'stressed'
  | 'disappointed'
  | 'excited';
export type TaskStatus = 'locked' | 'available' | 'in_progress' | 'delayed' | 'complete';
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

export interface PhoneChatMessage {
  id: string;
  senderId: TeammateId | 'faculty' | 'system';
  channel: 'group' | 'faculty';
  clock: string;
  text: Record<Language, string>;
}

export interface PhoneNotification {
  id: string;
  kind: 'quest' | 'task' | 'faculty' | 'disaster' | 'deadline';
  clock: string;
  text: Record<Language, string>;
}

export interface QuestProgressState {
  status: 'available' | 'active' | 'completed' | 'failed' | 'expired';
  expiresAtTimeRemaining: number;
}

export const INITIAL_TIME_REMAINING = 480; // 8h 00m (01:00 AM -> 09:00 AM)

export interface GameStateData {
  language: Language;
  currentLocation: LocationId;
  timeRemaining: number; // in minutes; 480 = 8h 00m
  urgencyStage: 0 | 1 | 2 | 3;
  chaiBoostCount: number;
  lastHungerAlertAt: number;
  lastEnergyAlertAt: number;
  deadlineTriggered: boolean;
  runStatus: RunStatus;
  actionsTaken: number;
  lastEventActionIndex: number;
  lastDisasterActionIndex: number;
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
  seenDisasters: string[];
  history: string[];
  quests: Partial<Record<QuestId, QuestProgressState>>;
  phone: {
    unreadCount: number;
    messages: PhoneChatMessage[];
    notifications: PhoneNotification[];
  };
  facultyBomb: {
    triggered: boolean;
    eventId: FacultyBombId | null;
    resolved: boolean;
    penaltyApplied: boolean;
  };
}

const SAVE_STORAGE_KEY = 'group-project-exe:save-v1';
const INTRO_STORAGE_KEY = 'group-project-exe:intro-seen';

export class GameStateStore {
  private state: GameStateData;
  private hasSavedRun = false;

  constructor() {
    this.state = this.createInitialState(loadSavedLanguage());
    this.hasSavedRun = this.checkSavedRunExists();
  }

  private checkSavedRunExists(): boolean {
    try {
      return Boolean(window.localStorage.getItem(SAVE_STORAGE_KEY));
    } catch {
      return false;
    }
  }

  public canContinue(): boolean {
    return this.hasSavedRun || this.checkSavedRunExists();
  }

  public hasSeenIntro(): boolean {
    try {
      return window.localStorage.getItem(INTRO_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  public markIntroSeen(): void {
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  }

  public saveProgress(): void {
    if (this.state.runStatus !== 'playing') return;
    try {
      const serializable = {
        ...this.state,
        talkedTo: Array.from(this.state.talkedTo)
      };
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(serializable));
      this.hasSavedRun = true;
    } catch {
      // ignore storage errors
    }
  }

  public loadSavedRun(): boolean {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Omit<GameStateData, 'talkedTo'> & { talkedTo?: string[] };
      const fresh = this.createInitialState(loadSavedLanguage());
      this.state = {
        ...fresh,
        ...parsed,
        language: loadSavedLanguage(),
        talkedTo: new Set(parsed.talkedTo ?? [])
      };
      this.hasSavedRun = true;
      return true;
    } catch {
      return false;
    }
  }

  public clearSavedRun(): void {
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    this.hasSavedRun = false;
  }

  private createInitialState(language: Language): GameStateData {
    return {
      language,
      currentLocation: 'hostel',
      timeRemaining: INITIAL_TIME_REMAINING,
      urgencyStage: 0,
      chaiBoostCount: 0,
      lastHungerAlertAt: 999,
      lastEnergyAlertAt: 999,
      deadlineTriggered: false,
      runStatus: 'playing',
      actionsTaken: 0,
      lastEventActionIndex: 0,
      lastDisasterActionIndex: 0,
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
      seenDisasters: [],
      history: [],
      quests: {
        one_chai: { status: 'available', expiresAtTimeRemaining: 320 },
        faculty_clarify: { status: 'available', expiresAtTimeRemaining: 300 }
      },
      phone: {
        unreadCount: 2,
        messages: [
          {
            id: 'init_1',
            senderId: 'gamer',
            channel: 'group',
            clock: '01:00',
            text: {
              hinglish: 'bhai 8 ghante bache hain! backend ka kya scene hai?',
              en: 'bro only 8 hours left! what is the plan for backend?'
            }
          },
          {
            id: 'init_2',
            senderId: 'loverboy',
            channel: 'group',
            clock: '01:01',
            text: {
              hinglish: 'presentation kaun bana raha hai? main intro slides dekh lunga.',
              en: 'who is on slides? I can handle the pitch deck once we have notes.'
            }
          },
          {
            id: 'init_fac_1',
            senderId: 'faculty',
            channel: 'faculty',
            clock: '00:45',
            text: {
              hinglish: 'Reminder: Final group project submission aaj subah 09:00 AM sharp hai (8 ghante bache).',
              en: 'Reminder: Final group project submission is at 09:00 AM sharp (8 hours remaining).'
            }
          }
        ],
        notifications: [
          {
            id: 'notif_init_1',
            kind: 'quest',
            clock: '01:00',
            text: {
              hinglish: 'Naya side quest: Bro, Bas Ek Chai (Gamer)',
              en: 'New side quest: Bro, Just One Chai (Gamer)'
            }
          },
          {
            id: 'notif_init_2',
            kind: 'faculty',
            clock: '00:45',
            text: {
              hinglish: 'Faculty notice: Submission 09:00 AM sharp (8h).',
              en: 'Faculty notice: Submission at 09:00 AM sharp (8h).'
            }
          }
        ]
      },
      facultyBomb: {
        triggered: false,
        eventId: null,
        resolved: false,
        penaltyApplied: false
      }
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
    this.saveProgress();
  }
}

export const gameState = new GameStateStore();
