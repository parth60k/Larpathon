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
    controlsSummary: 'Arrow Keys: Move  •  E / Space: Interact  •  Esc: Menu',
    phaseBadge: 'Phase 3 Campus Build • Story Onboarding'
  },
  hud: {
    locationHostel: 'Room 204',
    locationMess: 'Hostel Mess',
    locationChai: 'Chai Tapri',
    locationTerrace: 'Hostel Terrace',
    deadlineLabel: 'Deadline',
    progressLabel: 'Project',
    hungerLabel: 'Hunger',
    energyLabel: 'Energy',
    focusLabel: 'Focus',
    moraleLabel: 'Morale',
    trustLabel: 'Trust',
    coordinationLabel: 'Coord',
    stimulationLabel: 'Dopamine',
    controlsHint: 'Arrow Keys: Move • E / Space: Interact • Esc: Settings',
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
    note: 'Switching language updates everything immediately without resetting your current run.',
    guideHeading: 'Controls & Quick Guide',
    guideControls: 'Move with Arrow Keys • Press E or Space to interact • Press Esc for settings.',
    guideLoop:
      'Track 5 project milestones on the Laptop, assign teammates to their strengths, manage Hunger/Energy/Focus, and visit the Mess, Chai Tapri, or Terrace when needed.',
    skipOnboardingButton: 'Skip Onboarding',
    replayOnboardingButton: 'Replay Onboarding'
  },
  onboarding: {
    episodePrefix: 'Episode',
    skipButton: 'Skip',
    completedToast: 'All systems and campus spots unlocked — go crush that 9 AM submission!',
    lockedBreakToast: 'Check in with your squad and the laptop first — breaks unlock shortly!',
    lockedTravelToast: 'Get your bearings in Room 204 first — campus travel opens in Episode 6!',
    episodes: {
      1: {
        title: 'Welcome to Room 204',
        cue: 'You just woke up! Move around with Arrow keys and talk to a teammate.'
      },
      2: {
        title: 'The Project Situation',
        cue: 'Submission is 9 AM tomorrow! Walk to the Study Desk and open the Laptop.'
      },
      3: {
        title: 'Everyone Has a Job',
        cue: 'Talk to a teammate — assign them a task and pick how to respond.'
      },
      4: {
        title: 'Take a Breather',
        cue: 'Watch Hunger, Energy & Focus! Rest on the Bed or grab snacks at the Phone corner.'
      },
      5: {
        title: 'Everything Is Going Wrong',
        cue: 'Classic hostel chaos! Handle your first unexpected event.'
      },
      6: {
        title: 'Explore Campus',
        cue: 'The Corridor Door is open! Step out to visit the Mess, Chai Tapri, or Terrace.'
      }
    }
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
    playAgainButton: 'Start New Run',
    travelHeading: 'Where on Campus?',
    travelSubheading: 'Step out of Room 204 — each spot helps a different need at a small time cost.',
    travelMessTitle: 'Hostel Mess (10m)',
    travelMessDesc: 'Eat a proper meal and restore hunger.',
    travelChaiTitle: 'Chai Tapri (10m)',
    travelChaiDesc: 'Cutting chai, gossip, roasts, and team morale.',
    travelTerraceTitle: 'Hostel Terrace (5m)',
    travelTerraceDesc: 'Sunset breeze, calm talks, and mental recovery.',
    messHeading: 'Hostel Mess — Serving Counter',
    messSubheading: 'Grab a steel thali! The menu is unpredictable, but it beats starving.',
    messThaliTitle: 'Full Mess Thali (25m)',
    messThaliDesc: '+48 Hunger, +14 Energy, +4 Morale',
    messSnackTitle: 'Quick Samosa & Tea (15m)',
    messSnackDesc: '+24 Hunger, +8 Energy, +6 Morale',
    chaiHeading: 'Sharma Chai Tapri',
    chaiSubheading: 'Steaming kettle, cutting glasses, and peak evening campus energy.',
    chaiCuttingTitle: 'Cutting Chai for the Squad (20m)',
    chaiCuttingDesc: '+16 Morale, +10 Trust, +12 Energy, +8 Hunger',
    chaiBunTitle: 'Ginger Chai & Bun Maska (25m)',
    chaiBunDesc: '+26 Hunger, +14 Energy, +12 Morale',
    terraceHeading: 'Hostel Terrace — Sunset Spot',
    terraceSubheading: 'Cool evening breeze and distant campus lights — the best place to clear your head.',
    terraceSunsetTitle: 'Sunset Breeze Break (25m)',
    terraceSunsetDesc: '+22 Energy, +18 Focus, +14 Morale',
    terraceBreatheTitle: '10-Min Quiet Reset (10m)',
    terraceBreatheDesc: '+10 Focus, +10 Morale, +6 Energy'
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
    door: 'Corridor Door (Campus Travel)',
    bed: 'Hostel Bed',
    phone: 'Phone & Snacks Corner',
    mess_counter: 'Mess Serving Counter',
    mess_banter: 'Teammates at Mess Table',
    chai_counter: 'Chai Tapri Counter',
    chai_talk: 'Tapri Hangout (Talk)',
    terrace_bench: 'Sunset Terrace Bench',
    terrace_talk: 'Quiet Rooftop Talk',
    return_hostel: 'Back to Hostel Room 204'
  }
};
