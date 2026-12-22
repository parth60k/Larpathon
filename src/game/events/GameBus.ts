import type { DisasterEventDefinition } from '../../data/events/disasterEvents';
import type { FacultyBombDefinition } from '../../data/events/facultyBombs';
import type { RandomEventDefinition } from '../../data/events/randomEvents';
import type { InteractableId, Language, TeammateId } from '../../data/locales';
import type { LocationId, RunStatus } from '../systems/GameState';
import type { OnboardingState } from '../systems/OnboardingSystem';

export type CharacterReactionAnim =
  | 'smile'
  | 'reassure'
  | 'tease'
  | 'serious'
  | 'laugh'
  | 'annoyed'
  | 'sad'
  | 'excited';

export interface ActivePromptPayload {
  id: InteractableId;
  kind: 'npc' | 'object';
}

type EventMap = {
  'language:changed': Language;
  'state:changed': void;
  'onboarding:changed': Readonly<OnboardingState>;
  'ui:start-game': void;
  'ui:new-game': void;
  'ui:continue-game': void;
  'ui:replay-intro': void;
  'ui:intro-complete': void;
  'ui:return-title': void;
  'ui:open-settings': void;
  'ui:close-settings': void;
  'scene:hostel-ready': void;
  'scene:location-ready': LocationId;
  'scene:title-ready': void;
  'scene:ending-ready': void;
  'location:travel': LocationId;
  'action:sequence': {
    kind: 'eat' | 'sleep' | 'travel' | 'reels' | 'work' | 'stretch' | 'chai';
    title: string;
    subtitle: string;
    durationMs?: number;
    skippable?: boolean;
    onComplete: () => void;
  };
  'dialogue:react': {
    teammateId: TeammateId;
    playerAnim: CharacterReactionAnim;
    npcAnim: CharacterReactionAnim;
  };
  'time:deducted': {
    fromClock: string;
    toClock: string;
    deltaMinutes: number;
    label: string;
  };
  'interaction:prompt': ActivePromptPayload | null;
  'dialogue:open': InteractableId;
  'dialogue:close': void;
  'activity:open': 'laptop' | 'bed' | 'phone' | 'travel' | 'mess_counter' | 'chai_counter' | 'terrace_bench';
  'activity:close': void;
  'event:open': RandomEventDefinition;
  'event:close': void;
  'disaster:open': DisasterEventDefinition;
  'disaster:close': void;
  'faculty-bomb:open': FacultyBombDefinition;
  'faculty-bomb:close': void;
  'phone:open': void;
  'phone:close': void;
  'urgency:changed': 0 | 1 | 2 | 3;
  'survival:cue': 'hunger_low' | 'hunger_critical' | 'energy_low' | 'energy_critical';
  'camera:impact': 'soft' | 'major';
  'deadline:panic': void;
  'toast:show': string;
  'run:ended': RunStatus;
};

type Listener<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<keyof EventMap, Set<Listener<never>>>();

  public on<K extends keyof EventMap>(event: K, listener: Listener<EventMap[K]>): () => void {
    let bucket = this.listeners.get(event);
    if (!bucket) {
      bucket = new Set();
      this.listeners.set(event, bucket);
    }
    bucket.add(listener as Listener<never>);
    return () => {
      bucket?.delete(listener as Listener<never>);
    };
  }

  public emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    const bucket = this.listeners.get(event);
    if (!bucket) return;
    for (const listener of bucket) {
      (listener as Listener<EventMap[K]>)(payload);
    }
  }
}

export const gameBus = new TypedEventBus();
