import type { LocaleDictionary } from './types';

export const hinglishLocale: LocaleDictionary = {
  meta: {
    code: 'hinglish',
    label: 'Hinglish',
    nativeLabel: 'Hinglish (Default)',
    previewLine: '"Bro bas ek last match, phir backend pakka kar dunga."',
    badge: 'Recommended'
  },
  title: {
    gameName: 'GROUP PROJECT.exe',
    tagline: 'Chaar teammates. Ek deadline. Zero coordination.',
    premise:
      'Tum ho group ke Academic Weapon. Kal subah submission hai, aur tumhare teenon teammates apne hi zone mein hain.',
    languageHeading: 'Language chuno',
    languageHint: 'Baad mein settings se kabhi bhi badal sakte ho.',
    startButton: 'Hostel Room mein ghuso',
    controlsSummary: 'WASD / Arrows: Chalo  •  E / Space: Baat karo  •  Esc: Menu',
    phaseBadge: 'Phase 1 Visual Prototype • Placeholder Art'
  },
  hud: {
    locationHostel: 'Hostel Room 204',
    deadlineLabel: 'Deadline',
    deadlinePlaceholderValue: '12h 00m bache hain',
    progressLabel: 'Project',
    controlsHint: 'WASD / Arrows se chalo • E / Space se interact karo',
    languageButton: 'Bhasha',
    menuButton: 'Title',
    placeholderTag: 'Placeholder Art',
    talkedCounter: 'Teammates se baat hui'
  },
  settings: {
    heading: 'Language & Settings',
    languageLabel: 'Game ki language',
    closeButton: 'Wapas room mein',
    backToTitleButton: 'Title screen par jao',
    note: 'Language badalne se tumhara current progress reset nahi hoga.'
  },
  interaction: {
    promptPrefix: 'E / Space',
    talkTo: 'Se baat karo:',
    checkObject: 'Check karo:'
  },
  dialogue: {
    nextButton: 'Aage',
    closeButton: 'Theek hai',
    hint: 'E / Space: Aage  •  Esc: Band karo',
    moodLabels: {
      happy: 'Mast mood',
      neutral: 'Normal',
      irritated: 'Thoda chidha hua',
      playful: 'Masti mein',
      thoughtful: 'Deep mode'
    }
  },
  characters: {
    player: {
      name: 'Tum (Academic Weapon)',
      role: 'Team Lead (Majboori Mein)',
      shortTag: 'YOU'
    },
    gamer: {
      name: 'Gamer',
      role: 'Backend & Debugging Expert',
      shortTag: 'GAMER'
    },
    loverboy: {
      name: 'Loverboy',
      role: 'PPT & Viva Specialist',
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
