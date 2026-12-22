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
      'A group project was supposed to be worth 30 marks. Somehow, it became your entire personality. Manage your time, survive your teammates and somehow get the project submitted.',
    languageHeading: 'Language',
    languageHint: 'Switch anytime from Settings.',
    startButton: 'New Game',
    newGameButton: 'New Game',
    continueButton: 'Continue',
    settingsButton: 'Settings',
    creditsButton: 'Credits',
    creditsHeading: 'Credits',
    creditsBody:
      'GROUP PROJECT.exe — an illustrated indie game inspired by Indian college hostel life. Built with Phaser 3, TypeScript & Vite with original procedural artwork and authored writing.',
    controlsSummary: 'Arrow Keys: Move  •  E / Space: Interact  •  Esc: Menu',
    phaseBadge: 'Room 204 · Hostel Edition'
  },
  intro: {
    nextButton: 'Next',
    backButton: 'Back',
    skipButton: 'Skip',
    enterRoomButton: 'Enter Room 204',
    pages: [
      {
        chapter: '01 / 04',
        heading: 'Worth Thirty Marks',
        body: 'Submission is tomorrow at 9:00 AM. You are part of a four-person college project team, the clock is fixed, and the final night has just begun.',
        quote: '"The professor gave us two weeks. We created the project folder tonight at nine."',
        visual: 'assignment'
      },
      {
        chapter: '02 / 04',
        heading: 'Meet Your Squad',
        body: 'Gamer is brilliant at backend and debugging between ranked matches. Loverboy owns the slides and viva pitch when he is off the phone. Vibe Manager handles research and keeps morale alive.',
        quote: '"Everyone is genuinely talented — just rarely at the same hour."',
        visual: 'squad'
      },
      {
        chapter: '03 / 04',
        heading: 'Time and Energy Are Finite',
        body: 'Every milestone, meal, nap, and campus break costs minutes on the deadline. Push yourself on an empty stomach or zero sleep and your progress slows down.',
        quote: '"Sometimes you lock in. Sometimes you step out to the mess or chai tapri."',
        visual: 'clock'
      },
      {
        chapter: '04 / 04',
        heading: 'Your Decisions Shape the Ending',
        body: 'How you treat your teammates — motivate, roast, pressure, or support — shifts trust, coordination, and what unfolds in tomorrow morning\'s classroom.',
        quote: '"Step into Room 204. The deadline is ticking."',
        visual: 'classroom'
      }
    ]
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
    guideControls: 'Arrow Keys: Move • E / Space: Interact • P: Phone & Quests • Esc: Settings.',
    guideLoop:
      'Room 204 Map — Top Center: Laptop (Project Board) • Bottom Left: Bed (Sleep/Rest) • Bottom Right: Snacks & Maggi • Bottom Center: Door (Mess, Chai Tapri, Terrace). Finish all 5 milestones within 8 hours!',
    skipOnboardingButton: 'Skip Onboarding',
    replayOnboardingButton: 'Replay Onboarding',
    replayIntroButton: 'Replay Story Intro',
    audioHeading: 'Sound & Music',
    masterVolumeLabel: 'Master',
    musicVolumeLabel: 'Music',
    sfxVolumeLabel: 'Ambience & SFX',
    muteLabel: 'Mute',
    unmuteLabel: 'Unmute'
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
      happy: 'Happy',
      relaxed: 'Relaxed',
      neutral: 'Neutral',
      annoyed: 'Annoyed',
      stressed: 'Stressed',
      disappointed: 'Disappointed',
      excited: 'Excited',
      playful: 'Playful',
      thoughtful: 'Thoughtful'
    }
  },
  activities: {
    laptopHeading: 'Project Board — Laptop',
    laptopSubheading: 'Complete all five milestones, watch dependencies, and coordinate teammates.',
    workButton: 'Work Myself (35m)',
    lockedLabel: 'Blocked',
    delayedLabel: 'Delayed',
    inProgressLabel: 'In Progress',
    unassignedTaskLabel: 'Unassigned',
    yourTaskLabel: 'Your task',
    takeOverButton: 'Take Over (35m)',
    completeLabel: 'Completed',
    bestFitLabel: 'Best fit:',
    assignedPrefix: 'Assigned:',
    assignButton: 'Assign',
    bedHeading: 'Hostel Bed — Rest',
    bedSubheading: 'Resting restores work efficiency, though the deadline keeps ticking.',
    napTitle: 'Power Nap (35m)',
    napDesc: '+34 Energy, +12 Focus, -5 Hunger',
    stretchTitle: 'Quick Stretch & Water (15m)',
    stretchDesc: '+12 Energy, +8 Morale, -3 Hunger',
    phoneHeading: 'Phone & Midnight Snacks',
    phoneSubheading: 'Recharge your mood or grab instant noodles — just do not doomscroll.',
    scrollTitle: 'Scroll Reels (20m)',
    scrollDesc: '+22 Dopamine, +7 Morale, -12 Focus',
    maggiTitle: 'Hostel Noodles & Snacks (15m)',
    maggiDesc: '+32 Hunger, +8 Energy, +5 Morale',
    closeButton: 'Close',
    eventBadge: 'Random Event!',
    runCompleteHeading: 'Project 100% Ready — Submitted On Time!',
    deadlineMissedHeading: '9:00 AM Hit — Deadline Reached!',
    runSummaryProject: 'Project Completion',
    runSummaryTime: 'Time Remaining',
    runSummaryMorale: 'Team Morale',
    playAgainButton: 'Start New Run',
    submitProjectButton: 'Submit Project Now',
    mainMenuButton: 'Main Menu',
    skipCinematicButton: 'Skip',
    eatingMessCaption: 'Sitting down with a warm steel thali in the mess...',
    eatingMaggiCaption: 'Boiling instant noodles and sharing midnight snacks...',
    sleepingCaption: 'The ceiling fan hums quietly... taking a short nap...',
    travelCaptionPrefix: 'Heading to',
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
