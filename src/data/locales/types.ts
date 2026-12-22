export type Language = 'hinglish' | 'en';

export type CharacterId = 'player' | 'gamer' | 'loverboy' | 'vibeManager';

export type TeammateId = 'gamer' | 'loverboy' | 'vibeManager';

export type InteractableId =
  | 'gamer'
  | 'loverboy'
  | 'vibeManager'
  | 'laptop'
  | 'door'
  | 'bed'
  | 'phone'
  | 'mess_counter'
  | 'mess_banter'
  | 'chai_counter'
  | 'chai_talk'
  | 'terrace_bench'
  | 'terrace_talk'
  | 'return_hostel';

export type TaskId = 'research' | 'backend' | 'frontend' | 'presentation' | 'integration';

export type ChoiceStyle = 'motivate' | 'roast' | 'pressure' | 'support';

export interface LocaleDictionary {
  meta: {
    code: Language;
    label: string;
    nativeLabel: string;
    previewLine: string;
    badge: string;
  };
  title: {
    gameName: string;
    tagline: string;
    premise: string;
    languageHeading: string;
    languageHint: string;
    startButton: string;
    newGameButton: string;
    continueButton: string;
    settingsButton: string;
    creditsButton: string;
    creditsHeading: string;
    creditsBody: string;
    controlsSummary: string;
    phaseBadge: string;
  };
  intro: {
    nextButton: string;
    backButton: string;
    skipButton: string;
    enterRoomButton: string;
    pages: Array<{
      chapter: string;
      heading: string;
      body: string;
      quote: string;
      visual: 'assignment' | 'squad' | 'clock' | 'classroom';
    }>;
  };
  hud: {
    locationHostel: string;
    locationMess: string;
    locationChai: string;
    locationTerrace: string;
    deadlineLabel: string;
    progressLabel: string;
    hungerLabel: string;
    energyLabel: string;
    focusLabel: string;
    moraleLabel: string;
    trustLabel: string;
    coordinationLabel: string;
    stimulationLabel: string;
    controlsHint: string;
    languageButton: string;
    menuButton: string;
    hoursShort: string;
    minsShort: string;
  };
  settings: {
    heading: string;
    languageLabel: string;
    closeButton: string;
    backToTitleButton: string;
    note: string;
    guideHeading: string;
    guideControls: string;
    guideLoop: string;
    skipOnboardingButton: string;
    replayOnboardingButton: string;
    replayIntroButton: string;
    audioHeading: string;
    masterVolumeLabel: string;
    musicVolumeLabel: string;
    sfxVolumeLabel: string;
    muteLabel: string;
    unmuteLabel: string;
  };
  onboarding: {
    episodePrefix: string;
    skipButton: string;
    completedToast: string;
    lockedBreakToast: string;
    lockedTravelToast: string;
    episodes: Record<1 | 2 | 3 | 4 | 5 | 6, { title: string; cue: string }>;
  };
  interaction: {
    promptPrefix: string;
    talkTo: string;
    checkObject: string;
  };
  dialogue: {
    nextButton: string;
    closeButton: string;
    hint: string;
    assignHeading: string;
    unassignedLabel: string;
    currentTaskPrefix: string;
    choiceLabels: Record<ChoiceStyle, string>;
    moodLabels: {
      happy: string;
      relaxed: string;
      neutral: string;
      annoyed: string;
      stressed: string;
      disappointed: string;
      excited: string;
      playful: string;
      thoughtful: string;
    };
  };
  activities: {
    laptopHeading: string;
    laptopSubheading: string;
    workButton: string;
    lockedLabel: string;
    delayedLabel: string;
    inProgressLabel: string;
    unassignedTaskLabel: string;
    yourTaskLabel: string;
    takeOverButton: string;
    completeLabel: string;
    bestFitLabel: string;
    assignedPrefix: string;
    assignButton: string;
    bedHeading: string;
    bedSubheading: string;
    napTitle: string;
    napDesc: string;
    stretchTitle: string;
    stretchDesc: string;
    phoneHeading: string;
    phoneSubheading: string;
    scrollTitle: string;
    scrollDesc: string;
    maggiTitle: string;
    maggiDesc: string;
    closeButton: string;
    eventBadge: string;
    runCompleteHeading: string;
    deadlineMissedHeading: string;
    runSummaryProject: string;
    runSummaryTime: string;
    runSummaryMorale: string;
    playAgainButton: string;
    submitProjectButton: string;
    mainMenuButton: string;
    skipCinematicButton: string;
    eatingMessCaption: string;
    eatingMaggiCaption: string;
    sleepingCaption: string;
    travelCaptionPrefix: string;
    travelHeading: string;
    travelSubheading: string;
    travelMessTitle: string;
    travelMessDesc: string;
    travelChaiTitle: string;
    travelChaiDesc: string;
    travelTerraceTitle: string;
    travelTerraceDesc: string;
    messHeading: string;
    messSubheading: string;
    messThaliTitle: string;
    messThaliDesc: string;
    messSnackTitle: string;
    messSnackDesc: string;
    chaiHeading: string;
    chaiSubheading: string;
    chaiCuttingTitle: string;
    chaiCuttingDesc: string;
    chaiBunTitle: string;
    chaiBunDesc: string;
    terraceHeading: string;
    terraceSubheading: string;
    terraceSunsetTitle: string;
    terraceSunsetDesc: string;
    terraceBreatheTitle: string;
    terraceBreatheDesc: string;
  };
  tasks: Record<
    TaskId,
    {
      title: string;
      shortTitle: string;
      description: string;
      dependencyHint: string;
    }
  >;
  characters: Record<
    CharacterId,
    {
      name: string;
      role: string;
      shortTag: string;
    }
  >;
  objects: {
    laptop: string;
    door: string;
    bed: string;
    phone: string;
    mess_counter: string;
    mess_banter: string;
    chai_counter: string;
    chai_talk: string;
    terrace_bench: string;
    terrace_talk: string;
    return_hostel: string;
  };
}
