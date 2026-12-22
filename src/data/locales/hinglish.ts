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
      'Ek group project sirf 30 marks ka hona tha. Pata nahi kab woh tumhari poori personality ban gaya. Time sambhalo, teammates ko jhelo, aur kisi tarah project submit kar do.',
    languageHeading: 'Language',
    languageHint: 'Settings se kabhi bhi badal sakte ho.',
    startButton: 'New Game',
    newGameButton: 'New Game',
    continueButton: 'Continue',
    settingsButton: 'Settings',
    creditsButton: 'Credits',
    creditsHeading: 'Credits',
    creditsBody:
      'GROUP PROJECT.exe — Indian college hostel life se inspired ek illustrated indie game. Built with Phaser 3, TypeScript & Vite. Saara artwork aur dialogue original authored hai.',
    controlsSummary: 'Arrow Keys: Chalo  •  E / Space: Interact  •  Esc: Menu',
    phaseBadge: 'Room 204 · Hostel Edition'
  },
  intro: {
    nextButton: 'Aage',
    backButton: 'Peeche',
    skipButton: 'Skip',
    enterRoomButton: 'Room 204 Mein Chalo',
    pages: [
      {
        chapter: '01 / 04',
        heading: 'Tees Marks Ki Kahani',
        body: 'Kal subah 9 baje project submission hai. Chaar logon ka group hai, ek fixed deadline hai, aur aakhri raat shuru ho chuki hai.',
        quote: '"Sir ne bola tha 2 hafte pehle shuru karna. Humne aaj shaam 9 baje folder banaya."',
        visual: 'assignment'
      },
      {
        chapter: '02 / 04',
        heading: 'Tumhare Teen Teammates',
        body: 'Gamer backend aur bugs mein tez hai par ranked match mein phansa rehta hai. Loverboy viva aur slides ka king hai par calls par gayab ho jata hai. Vibe Manager research aur morale zinda rakhta hai.',
        quote: '"Har kisi ka apna talent hai — bas timing kisi ki match nahi karti."',
        visual: 'squad'
      },
      {
        chapter: '03 / 04',
        heading: 'Time Aur Energy Dono Limited Hain',
        body: 'Har task, khaana, power nap, ya campus break clock ke minutes leta hai. Bhookh ya thakaan zyada badh gayi toh kaam ki speed gir jayegi.',
        quote: '"Kabhi lock in karna padega, kabhi mess ya chai tapri par break lena padega."',
        visual: 'clock'
      },
      {
        chapter: '04 / 04',
        heading: 'Tumhare Faisle Ending Tay Karenge',
        body: 'Tum teammates se kaise baat karte ho — motivate, roast, pressure, ya support — usse trust, coordination, aur kal classroom mein milne wala grade badlega.',
        quote: '"Chalo Room 204 mein chalte hain. Deadline tik-tik kar rahi hai."',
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
    guideControls: 'Arrow Keys se chalo • E / Space: Interact • P: Phone & Quests • Esc: Settings.',
    guideLoop:
      'Room 204 Guide — Upar beech mein: Laptop (Project Board) • Neeche baayein: Bed (Sleep/Rest) • Neeche daayein: Snacks & Maggi • Neeche beech mein: Door (Mess, Chai Tapri, Terrace). 8 ghante mein 5 milestones complete karo!',
    skipOnboardingButton: 'Onboarding skip karo',
    replayOnboardingButton: 'Onboarding phir se dekho',
    replayIntroButton: 'Story Intro phir se dekho',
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
      relaxed: 'Chill',
      neutral: 'Normal',
      annoyed: 'Thoda chidha hua',
      stressed: 'Stressed',
      disappointed: 'Udaas',
      excited: 'Full hyped',
      playful: 'Masti mein',
      thoughtful: 'Deep mode'
    }
  },
  activities: {
    laptopHeading: 'Project Board — Laptop',
    laptopSubheading: 'Milestones complete karo, dependencies dhyan rakho, aur teammates ko kaam do.',
    workButton: 'Khud kaam karo (35m)',
    lockedLabel: 'Blocked',
    delayedLabel: 'Delayed',
    inProgressLabel: 'In Progress',
    unassignedTaskLabel: 'Unassigned',
    yourTaskLabel: 'Tumhara task',
    takeOverButton: 'Khud lo (35m)',
    completeLabel: 'Done',
    bestFitLabel: 'Best fit:',
    assignedPrefix: 'Assigned:',
    assignButton: 'Assign',
    bedHeading: 'Hostel Bed — Aaram',
    bedSubheading: 'Thoda rest lene se work speed wapas aati hai, par clock chalti rahegi.',
    napTitle: 'Power Nap (35m)',
    napDesc: '+34 Energy, +12 Focus, -5 Bhookh',
    stretchTitle: 'Stretch & Paani Break (15m)',
    stretchDesc: '+12 Energy, +8 Morale, -3 Bhookh',
    phoneHeading: 'Phone & Midnight Snacks',
    phoneSubheading: 'Thoda chill ya pet pooja — par reels mein zyada mat phansna.',
    scrollTitle: 'Reels Scroll Karo (20m)',
    scrollDesc: '+22 Dopamine, +7 Morale, -12 Focus',
    maggiTitle: '2-Min Maggi & Snacks (15m)',
    maggiDesc: '+32 Bhookh, +8 Energy, +5 Morale',
    closeButton: 'Band karo',
    eventBadge: 'Hostel Event!',
    runCompleteHeading: 'Project 100% Ready — Time Pe Submit!',
    deadlineMissedHeading: 'Subah 9 Baj Gaye — Deadline Khatam!',
    runSummaryProject: 'Project Completion',
    runSummaryTime: 'Bacha Hua Time',
    runSummaryMorale: 'Team Morale',
    playAgainButton: 'Naya Run Shuru Karo',
    submitProjectButton: 'Abhi Submit Karo (Classroom)',
    mainMenuButton: 'Main Menu',
    skipCinematicButton: 'Skip',
    eatingMessCaption: 'Steel thali par garma-garam mess khaana chal raha hai...',
    eatingMaggiCaption: 'Kettle mein 2-minute noodles aur midnight snacks...',
    sleepingCaption: 'Ceiling fan ghoom raha hai... thoda power nap...',
    travelCaptionPrefix: 'Ja rahe hain:',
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
