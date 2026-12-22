export type Language = 'hinglish' | 'en';

export type CharacterId = 'player' | 'gamer' | 'loverboy' | 'vibeManager';

export type InteractableId = 'gamer' | 'loverboy' | 'vibeManager' | 'laptop' | 'door' | 'bed';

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
    controlsSummary: string;
    phaseBadge: string;
  };
  hud: {
    locationHostel: string;
    deadlineLabel: string;
    deadlinePlaceholderValue: string;
    progressLabel: string;
    controlsHint: string;
    languageButton: string;
    menuButton: string;
    placeholderTag: string;
    talkedCounter: string;
  };
  settings: {
    heading: string;
    languageLabel: string;
    closeButton: string;
    backToTitleButton: string;
    note: string;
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
    moodLabels: {
      happy: string;
      neutral: string;
      irritated: string;
      playful: string;
      thoughtful: string;
    };
  };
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
  };
}
