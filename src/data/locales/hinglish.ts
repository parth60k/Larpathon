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
      'Tum ho group ke Academic Weapon. Kal subah 9 baje submission hai — tasks baanto, apna energy aur focus sambhalo, aur team ko bikharne mat do.',
    languageHeading: 'Language chuno',
    languageHint: 'Baad mein settings se kabhi bhi badal sakte ho.',
    startButton: 'Hostel Room mein ghuso',
    controlsSummary: 'Arrow Keys: Chalo  •  E / Space: Interact  •  Esc: Menu',
    phaseBadge: 'Phase 3 Campus Build • Story Onboarding'
  },
  hud: {
    locationHostel: 'Room 204',
    locationMess: 'Hostel Mess',
    locationChai: 'Chai Tapri',
    locationTerrace: 'Hostel Terrace',
    deadlineLabel: 'Deadline',
    progressLabel: 'Project',
    hungerLabel: 'Bhookh',
    energyLabel: 'Energy',
    focusLabel: 'Focus',
    moraleLabel: 'Morale',
    trustLabel: 'Trust',
    coordinationLabel: 'Coord',
    stimulationLabel: 'Dopamine',
    controlsHint: 'Arrow Keys: Chalo • E / Space: Interact • Esc: Settings',
    languageButton: 'Bhasha',
    menuButton: 'Title',
    hoursShort: 'h',
    minsShort: 'm'
  },
  settings: {
    heading: 'Language & Settings',
    languageLabel: 'Game ki language',
    closeButton: 'Wapas room mein',
    backToTitleButton: 'Title screen par jao',
    note: 'Language badalne se tumhara current progress reset nahi hoga.',
    guideHeading: 'Controls & Quick Guide',
    guideControls: 'Arrow Keys se chalo • E ya Space se interact karo • Esc se menu kholo.',
    guideLoop:
      'Laptop par 5 milestones track karo, teammates ko unke best-fit tasks do, apna Bhookh/Energy/Focus sambhalo, aur Mess, Chai Tapri ya Terrace par break lo.',
    skipOnboardingButton: 'Onboarding skip karo',
    replayOnboardingButton: 'Onboarding phir se dekho'
  },
  onboarding: {
    episodePrefix: 'Episode',
    skipButton: 'Skip',
    completedToast: 'Poora campus aur saare systems unlock ho gaye — ab submission phod do!',
    lockedBreakToast: 'Pehle teammates aur project board dekh lete hain — rest/snacks thodi der mein!',
    lockedTravelToast: 'Abhi room mein thoda settle ho jao — campus travel Episode 6 mein khulega!',
    episodes: {
      1: {
        title: 'Room 204 Mein Swagat Hai',
        cue: 'Abhi aankh khuli hai! Arrow keys se chalo aur kisi teammate se baat karo.'
      },
      2: {
        title: 'Project Ka Scene',
        cue: 'Kal subah 9 AM submission hai! Study Desk par jaakar Laptop kholo.'
      },
      3: {
        title: 'Sabka Apna Kaam',
        cue: 'Teammate se baat karo — unhe task assign karo aur ek response chuno.'
      },
      4: {
        title: 'Thoda Saans Lo',
        cue: 'Bhookh, Energy aur Focus dekho! Bed par rest karo ya Phone corner se snacks lo.'
      },
      5: {
        title: 'Sab Kuch Gadbad Ho Raha Hai',
        cue: 'Hostel chaos shuru! Apna pehla random event handle karo.'
      },
      6: {
        title: 'Campus Ghoom Aao',
        cue: 'Corridor Door khul gaya! Mess, Chai Tapri ya Terrace visit karo.'
      }
    }
  },
  interaction: {
    promptPrefix: 'E / Space',
    talkTo: 'Se baat karo:',
    checkObject: 'Use karo:'
  },
  dialogue: {
    nextButton: 'Aage',
    closeButton: 'Theek hai',
    hint: 'Choice chuno ya Esc dabao band karne ke liye',
    assignHeading: 'Task assign karo',
    unassignedLabel: 'Abhi koi task nahi',
    currentTaskPrefix: 'Kaam:',
    choiceLabels: {
      motivate: 'Motivate karo',
      roast: 'Halka roast karo',
      pressure: 'Deadline pressure do',
      support: 'Support / Negotiate karo'
    },
    moodLabels: {
      happy: 'Mast mood',
      neutral: 'Normal',
      irritated: 'Chidha hua',
      burnt_out: 'Burnt out',
      playful: 'Masti mein',
      thoughtful: 'Deep mode'
    }
  },
  activities: {
    laptopHeading: 'Project Board — Laptop',
    laptopSubheading: 'Milestones complete karo, dependencies dhyan rakho, aur teammates ko kaam do.',
    workButton: 'Khud kaam karo (45m)',
    lockedLabel: 'Locked',
    completeLabel: 'Done!',
    bestFitLabel: 'Best fit:',
    assignedPrefix: 'Assigned:',
    assignButton: 'Assign',
    bedHeading: 'Hostel Bed — Aaram',
    bedSubheading: 'Thoda rest lene se work speed wapas aati hai, par clock chalti rahegi.',
    napTitle: 'Power Nap (40m)',
    napDesc: '+32 Energy, +12 Focus, -8 Bhookh',
    stretchTitle: 'Stretch & Paani Break (15m)',
    stretchDesc: '+12 Energy, +8 Morale, -3 Bhookh',
    phoneHeading: 'Phone & Midnight Snacks',
    phoneSubheading: 'Thoda chill ya pet pooja — par reels mein zyada mat phansna.',
    scrollTitle: 'Reels Scroll Karo (20m)',
    scrollDesc: '+22 Dopamine, +7 Morale, -12 Focus',
    maggiTitle: '2-Min Maggi & Snacks (15m)',
    maggiDesc: '+30 Bhookh, +8 Energy, +5 Morale',
    closeButton: 'Band karo',
    eventBadge: 'Hostel Event!',
    runCompleteHeading: 'Project 100% Ready — Time Pe Submit!',
    deadlineMissedHeading: 'Subah 9 Baj Gaye — Deadline Khatam!',
    runSummaryProject: 'Project Completion',
    runSummaryTime: 'Bacha Hua Time',
    runSummaryMorale: 'Team Morale',
    playAgainButton: 'Naya Run Shuru Karo',
    travelHeading: 'Campus Mein Kahan Jaana Hai?',
    travelSubheading: 'Room 204 se bahar niklo — har jagah ka apna fayda aur time cost hai.',
    travelMessTitle: 'Hostel Mess (10m)',
    travelMessDesc: 'Proper thali khao aur bhookh mitao.',
    travelChaiTitle: 'Chai Tapri (10m)',
    travelChaiDesc: 'Cutting chai, gossip, roast aur morale boost.',
    travelTerraceTitle: 'Hostel Terrace (5m)',
    travelTerraceDesc: 'Sunset hawa, shaanti aur focus/energy recovery.',
    messHeading: 'Hostel Mess — Serving Counter',
    messSubheading: 'Steel thali uthao! Khana thoda unpredictable hai, par pet zaroor bharega.',
    messThaliTitle: 'Full Hostel Thali (25m)',
    messThaliDesc: '+48 Bhookh, +14 Energy, +4 Morale',
    messSnackTitle: 'Quick Samosa & Chai (15m)',
    messSnackDesc: '+24 Bhookh, +8 Energy, +6 Morale',
    chaiHeading: 'Sharma Chai Tapri',
    chaiSubheading: 'Garam kettle, cutting glasses aur campus ki sabse best evening vibe.',
    chaiCuttingTitle: 'Squad Cutting Chai Round (20m)',
    chaiCuttingDesc: '+16 Morale, +10 Trust, +12 Energy, +8 Bhookh',
    chaiBunTitle: 'Adrak Chai & Bun Maska (25m)',
    chaiBunDesc: '+26 Bhookh, +14 Energy, +12 Morale',
    terraceHeading: 'Hostel Terrace — Sunset Spot',
    terraceSubheading: 'Shaam ki thandi hawa aur door campus ki lights — dimaag reset karne ki best jagah.',
    terraceSunsetTitle: 'Sunset Breeze Break (25m)',
    terraceSunsetDesc: '+22 Energy, +18 Focus, +14 Morale',
    terraceBreatheTitle: '10-Min Quiet Reset (10m)',
    terraceBreatheDesc: '+10 Focus, +10 Morale, +6 Energy'
  },
  tasks: {
    research: {
      title: 'Research & Requirements',
      shortTitle: 'Research',
      description: 'Problem statement, architecture notes aur rubric points set karo.',
      dependencyHint: 'Start se hi unlocked'
    },
    backend: {
      title: 'Backend & Database',
      shortTitle: 'Backend',
      description: 'API routes, schema aur core logic banana.',
      dependencyHint: 'Research >= 50% chahiye'
    },
    frontend: {
      title: 'Frontend & UI',
      shortTitle: 'Frontend',
      description: 'Screens, layout aur smooth user flow build karna.',
      dependencyHint: 'Research >= 50% chahiye'
    },
    presentation: {
      title: 'Presentation & Docs',
      shortTitle: 'PPT & Docs',
      description: 'Slides, report aur viva pitch ready karna.',
      dependencyHint: 'Parallel mein chal sakta hai'
    },
    integration: {
      title: 'Integration & Final Testing',
      shortTitle: 'Integration',
      description: 'Sab merge karke bugs fix karna aur demo test karna.',
      dependencyHint: 'Backend >= 75% aur Frontend >= 75% chahiye'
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
    door: 'Corridor Door (Campus Travel)',
    bed: 'Hostel Bed',
    phone: 'Phone & Snacks Corner',
    mess_counter: 'Mess Serving Counter',
    mess_banter: 'Teammates at Mess Table',
    chai_counter: 'Chai Tapri Counter',
    chai_talk: 'Tapri Adda (Talk)',
    terrace_bench: 'Sunset Terrace Bench',
    terrace_talk: 'Quiet Rooftop Talk',
    return_hostel: 'Back to Hostel Room 204'
  }
};
