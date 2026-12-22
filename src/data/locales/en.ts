import type { LocaleDictionary } from './types';

export const enLocale: LocaleDictionary = {
  meta: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    previewLine: '"Bro just one last match, then I swear I will finish the backend."',
    badge: 'Casual Student English'
  },
  title: {
    gameName: 'GROUP PROJECT.exe',
    tagline: 'Four teammates. One deadline. Zero coordination.',
    premise:
      'You are the Academic Weapon of the squad. Submission is at 9 AM tomorrow — assign milestones, manage your energy and focus, and keep the team together.',
    languageHeading: 'Choose your language',
    languageHint: 'You can switch anytime from the settings button.',
    startButton: 'Enter Hostel Room',
    controlsSummary: 'WASD / Arrows: Move  •  E / Space: Interact  •  Esc: Menu',
    phaseBadge: 'Phase 2 Core Gameplay • Local Authored Build'
  },
  hud: {
    locationHostel: 'Room 204',
    deadlineLabel: 'Deadline',
    progressLabel: 'Project',
    hungerLabel: 'Hunger',
    energyLabel: 'Energy',
    focusLabel: 'Focus',
    moraleLabel: 'Morale',
    trustLabel: 'Trust',
    coordinationLabel: 'Coord',
    stimulationLabel: 'Dopamine',
    controlsHint: 'WASD / Arrows: Move • E / Space: Interact • Esc: Settings',
    languageButton: 'Language',
    menuButton: 'Title',
    hoursShort: 'h',
    minsShort: 'm'
  },
  settings: {
    heading: 'Language & Settings',
    languageLabel: 'Display & dialogue language',
    closeButton: 'Back to Room',
    backToTitleButton: 'Return to Title',
    note: 'Switching language updates everything immediately without resetting your current run.'
  },
  interaction: {
    promptPrefix: 'E / Space',
    talkTo: 'Talk to',
    checkObject: 'Use'
  },
  dialogue: {
    nextButton: 'Next',
    closeButton: 'Got it',
    hint: 'Pick a response or press Esc to close',
    assignHeading: 'Assign a task',
    unassignedLabel: 'No task assigned',
    currentTaskPrefix: 'Task:',
    choiceLabels: {
      motivate: 'Motivate',
      roast: 'Playful Roast',
      pressure: 'Apply Pressure',
      support: 'Support / Negotiate'
    },
    moodLabels: {
      happy: 'Vibing',
      neutral: 'Chill',
      irritated: 'Irritated',
      burnt_out: 'Burnt Out',
      playful: 'Playful',
      thoughtful: 'Deep Mode'
    }
  },
  activities: {
    laptopHeading: 'Project Board — Laptop',
    laptopSubheading: 'Complete all five milestones, watch dependencies, and coordinate teammates.',
    workButton: 'Work Myself (45m)',
    lockedLabel: 'Locked',
    completeLabel: 'Complete',
    bestFitLabel: 'Best fit:',
    assignedPrefix: 'Assigned:',
    assignButton: 'Assign',
    bedHeading: 'Hostel Bed — Rest',
    bedSubheading: 'Resting restores work efficiency, though the deadline keeps ticking.',
    napTitle: 'Power Nap (40m)',
    napDesc: '+32 Energy, +12 Focus, -8 Hunger',
    stretchTitle: 'Quick Stretch & Water (15m)',
    stretchDesc: '+12 Energy, +8 Morale, -3 Hunger',
    phoneHeading: 'Phone & Midnight Snacks',
    phoneSubheading: 'Recharge your mood or grab instant noodles — just do not doomscroll.',
    scrollTitle: 'Scroll Reels (20m)',
    scrollDesc: '+22 Dopamine, +7 Morale, -12 Focus',
    maggiTitle: 'Hostel Noodles & Snacks (15m)',
    maggiDesc: '+30 Hunger, +8 Energy, +5 Morale',
    closeButton: 'Close',
    eventBadge: 'Random Event!',
    runCompleteHeading: 'Project 100% Ready — Submitted On Time!',
    deadlineMissedHeading: '9:00 AM Hit — Deadline Reached!',
    runSummaryProject: 'Project Completion',
    runSummaryTime: 'Time Remaining',
    runSummaryMorale: 'Team Morale',
    playAgainButton: 'Start New Run'
  },
  tasks: {
    research: {
      title: 'Research & Requirements',
      shortTitle: 'Research',
      description: 'Lock down the problem statement, architecture notes, and rubric.',
      dependencyHint: 'Unlocked from start'
    },
    backend: {
      title: 'Backend & Database',
      shortTitle: 'Backend',
      description: 'Build API endpoints, database schema, and core server logic.',
      dependencyHint: 'Needs Research >= 50%'
    },
    frontend: {
      title: 'Frontend & UI',
      shortTitle: 'Frontend',
      description: 'Build clean screens, layout, and smooth user interactions.',
      dependencyHint: 'Needs Research >= 50%'
    },
    presentation: {
      title: 'Presentation & Docs',
      shortTitle: 'Slides & Docs',
      description: 'Prepare slides, report formatting, and viva talking points.',
      dependencyHint: 'Can progress in parallel'
    },
    integration: {
      title: 'Integration & Final Testing',
      shortTitle: 'Integration',
      description: 'Merge everything, squash last-minute bugs, and test the demo.',
      dependencyHint: 'Needs Backend >= 75% & Frontend >= 75%'
    }
  },
  characters: {
    player: {
      name: 'You (Academic Weapon)',
      role: 'Unwilling Team Lead',
      shortTag: 'YOU'
    },
    gamer: {
      name: 'Gamer',
      role: 'Backend & Debugging Ace',
      shortTag: 'GAMER'
    },
    loverboy: {
      name: 'Loverboy',
      role: 'Slides & Pitch Specialist',
      shortTag: 'LOVERBOY'
    },
    vibeManager: {
      name: 'Vibe Manager',
      role: 'Research, Chai & Morale',
      shortTag: 'VIBE MGR'
    }
  },
  objects: {
    laptop: 'Study Desk & Laptop',
    door: 'Hostel Corridor Door',
    bed: 'Hostel Bed',
    phone: 'Phone & Snacks Corner'
  }
};
