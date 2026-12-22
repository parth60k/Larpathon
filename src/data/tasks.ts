import type { CharacterId, TaskId } from './locales/types';

export interface TaskDefinition {
  id: TaskId;
  bestFit: CharacterId;
  secondaryFit?: CharacterId;
  weight: number;
  basePlayerGain: number;
  baseNpcGain: number;
  dependencies: Array<{ taskId: TaskId; minProgress: number }>;
}

export const TASK_ORDER: TaskId[] = [
  'research',
  'backend',
  'frontend',
  'presentation',
  'integration'
];

export const TASK_DEFINITIONS: Record<TaskId, TaskDefinition> = {
  research: {
    id: 'research',
    bestFit: 'vibeManager',
    secondaryFit: 'player',
    weight: 18,
    basePlayerGain: 28,
    baseNpcGain: 22,
    dependencies: []
  },
  backend: {
    id: 'backend',
    bestFit: 'gamer',
    secondaryFit: 'player',
    weight: 22,
    basePlayerGain: 24,
    baseNpcGain: 22,
    dependencies: [{ taskId: 'research', minProgress: 50 }]
  },
  frontend: {
    id: 'frontend',
    bestFit: 'player',
    secondaryFit: 'vibeManager',
    weight: 22,
    basePlayerGain: 30,
    baseNpcGain: 18,
    dependencies: [{ taskId: 'research', minProgress: 50 }]
  },
  presentation: {
    id: 'presentation',
    bestFit: 'loverboy',
    secondaryFit: 'vibeManager',
    weight: 18,
    basePlayerGain: 24,
    baseNpcGain: 24,
    dependencies: []
  },
  integration: {
    id: 'integration',
    bestFit: 'player',
    secondaryFit: 'gamer',
    weight: 20,
    basePlayerGain: 26,
    baseNpcGain: 20,
    dependencies: [
      { taskId: 'backend', minProgress: 75 },
      { taskId: 'frontend', minProgress: 75 }
    ]
  }
};
