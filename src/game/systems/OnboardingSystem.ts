import { gameBus } from '../events/GameBus';

export type EpisodeNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface OnboardingState {
  episode: EpisodeNumber;
  completed: boolean;
  skipped: boolean;
  movedEnough: boolean;
  talkedToTeammate: boolean;
  openedLaptop: boolean;
  assignedOrChose: boolean;
  usedBreakActivity: boolean;
  resolvedFirstEvent: boolean;
  visitedCampus: boolean;
}

const STORAGE_KEY = 'group-project-exe:onboarding';

function defaultState(): OnboardingState {
  return {
    episode: 1,
    completed: false,
    skipped: false,
    movedEnough: false,
    talkedToTeammate: false,
    openedLaptop: false,
    assignedOrChose: false,
    usedBreakActivity: false,
    resolvedFirstEvent: false,
    visitedCampus: false
  };
}

class OnboardingManager {
  private state: OnboardingState;

  constructor() {
    this.state = this.load();
  }

  private load(): OnboardingState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<OnboardingState>;
        return {
          ...defaultState(),
          ...parsed,
          episode:
            parsed.episode && parsed.episode >= 1 && parsed.episode <= 6
              ? (parsed.episode as EpisodeNumber)
              : 1
        };
      }
    } catch {
      // Safe fallback to fresh Episode 1
    }
    return defaultState();
  }

  private save(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage errors
    }
  }

  private notify(): void {
    this.save();
    gameBus.emit('onboarding:changed', this.getState());
  }

  public getState(): Readonly<OnboardingState> {
    return this.state;
  }

  public isComplete(): boolean {
    return this.state.completed;
  }

  public isFeatureUnlocked(
    feature: 'deadline' | 'laptop' | 'choices' | 'meters' | 'breaks' | 'events' | 'travel'
  ): boolean {
    if (this.state.completed) return true;
    const ep = this.state.episode;
    switch (feature) {
      case 'deadline':
      case 'laptop':
        return ep >= 2;
      case 'choices':
        return ep >= 3;
      case 'meters':
      case 'breaks':
        return ep >= 4;
      case 'events':
        return ep >= 5;
      case 'travel':
        return ep >= 6;
    }
  }

  public recordMovement(): void {
    if (this.state.completed || this.state.movedEnough) return;
    this.state.movedEnough = true;
    this.checkAdvance();
    this.notify();
  }

  public recordTeammateTalk(): void {
    if (this.state.completed) return;
    if (!this.state.talkedToTeammate) {
      this.state.talkedToTeammate = true;
      this.checkAdvance();
      this.notify();
    }
  }

  public recordLaptopOpened(): void {
    if (this.state.completed) return;
    if (this.state.episode >= 2 && !this.state.openedLaptop) {
      this.state.openedLaptop = true;
      this.checkAdvance();
      this.notify();
    }
  }

  public recordAssignOrChoice(): void {
    if (this.state.completed) return;
    if (this.state.episode >= 3 && !this.state.assignedOrChose) {
      this.state.assignedOrChose = true;
      this.checkAdvance();
      this.notify();
    }
  }

  public recordBreakActivity(): void {
    if (this.state.completed) return;
    if (this.state.episode >= 4 && !this.state.usedBreakActivity) {
      this.state.usedBreakActivity = true;
      this.checkAdvance();
      this.notify();
    }
  }

  public recordEventResolved(): void {
    if (this.state.completed) return;
    if (this.state.episode >= 5 && !this.state.resolvedFirstEvent) {
      this.state.resolvedFirstEvent = true;
      this.checkAdvance();
      this.notify();
    }
  }

  public recordCampusVisit(): void {
    if (this.state.completed) return;
    if (this.state.episode >= 6 && !this.state.visitedCampus) {
      this.state.visitedCampus = true;
      this.state.completed = true;
      this.notify();
    }
  }

  private checkAdvance(): void {
    if (this.state.episode === 1 && this.state.movedEnough && this.state.talkedToTeammate) {
      this.state.episode = 2;
    }
    if (this.state.episode === 2 && this.state.openedLaptop) {
      this.state.episode = 3;
    }
    if (this.state.episode === 3 && this.state.assignedOrChose) {
      this.state.episode = 4;
    }
    if (this.state.episode === 4 && this.state.usedBreakActivity) {
      this.state.episode = 5;
    }
    if (this.state.episode === 5 && this.state.resolvedFirstEvent) {
      this.state.episode = 6;
    }
  }

  public skip(): void {
    this.state.completed = true;
    this.state.skipped = true;
    this.state.episode = 6;
    this.notify();
  }

  public restart(): void {
    this.state = defaultState();
    this.notify();
  }
}

export const onboarding = new OnboardingManager();
