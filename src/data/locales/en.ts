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
      'You are the Academic Weapon of the squad. Submission is tomorrow morning, and your three teammates are in completely different worlds.',
    languageHeading: 'Choose your language',
    languageHint: 'You can switch anytime from the settings button.',
    startButton: 'Enter Hostel Room',
    controlsSummary: 'WASD / Arrows: Move  •  E / Space: Interact  •  Esc: Menu',
    phaseBadge: 'Phase 1 Visual Prototype • Placeholder Art'
  },
  hud: {
    locationHostel: 'Hostel Room 204',
    deadlineLabel: 'Deadline',
    deadlinePlaceholderValue: '12h 00m left',
    progressLabel: 'Project',
    controlsHint: 'Move with WASD / Arrows • Press E / Space to interact',
    languageButton: 'Language',
    menuButton: 'Title',
    placeholderTag: 'Placeholder Art',
    talkedCounter: 'Teammates met'
  },
  settings: {
    heading: 'Language & Settings',
    languageLabel: 'Display & dialogue language',
    closeButton: 'Back to Room',
    backToTitleButton: 'Return to Title',
    note: 'Switching language updates everything immediately without resetting your room progress.'
  },
  interaction: {
    promptPrefix: 'E / Space',
    talkTo: 'Talk to',
    checkObject: 'Inspect'
  },
  dialogue: {
    nextButton: 'Next',
    closeButton: 'Got it',
    hint: 'E / Space: Next  •  Esc: Close',
    moodLabels: {
      happy: 'Vibing',
      neutral: 'Chill',
      irritated: 'Stressed',
      playful: 'Playful',
      thoughtful: 'Deep Mode'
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
    bed: 'Hostel Bed'
  }
};
