import type { StatEffects } from './randomEvents';
import type { Language, TaskId } from '../locales/types';

export interface DisasterChoice {
  id: string;
  label: Record<Language, string>;
  consequenceNote: Record<Language, string>;
  timeCost: number;
  effects: StatEffects;
  taskPenalty?: { taskId: TaskId; amount: number };
}

export interface DisasterEventDefinition {
  id: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  description: Record<Language, string>;
  chatPanic: Record<Language, string>;
  choices: DisasterChoice[];
}

export const DISASTER_EVENTS: DisasterEventDefinition[] = [
  {
    id: 'wifi_blackout',
    title: { hinglish: 'HOSTEL WI-FI DEAD!', en: 'HOSTEL WI-FI BLACKOUT!' },
    subtitle: { hinglish: 'Major Campus Outage', en: 'Major Campus Outage' },
    description: {
      hinglish:
        'Poore hostel wing ka Wi-Fi ud gaya hai! Git push, Drive sync aur online docs sab atak gaye.',
      en: 'The entire hostel wing just lost Wi-Fi! Git pushes, Drive sync, and shared docs are frozen.'
    },
    chatPanic: {
      hinglish: 'bhai wifi gaya!! kisi ke paas 5G hotspot hai kya??',
      en: 'bro wifi is completely dead!! anyone got 5G hotspot??'
    },
    choices: [
      {
        id: 'hotspot_rescue',
        label: { hinglish: 'Hotspot setup karo & local sync chalao (-25m)', en: 'Tether hotspot & sync locally (-25m)' },
        consequenceNote: {
          hinglish: '25 min gaye par sabka code safe push ho gaya.',
          en: 'Lost 25 minutes, but every commit synced safely.'
        },
        timeCost: 25,
        effects: { energy: -6, trust: 6, coordination: 4 }
      },
      {
        id: 'wait_outage',
        label: { hinglish: 'Wait karo jab tak router wapas aaye (-45m)', en: 'Wait for hostel Wi-Fi to return (-45m)' },
        consequenceNote: {
          hinglish: '45 min waste ho gaye aur sabka focus gir gaya.',
          en: '45 minutes wasted staring at loading spinners.'
        },
        timeCost: 45,
        effects: { focus: -10, morale: -8 }
      }
    ]
  },
  {
    id: 'wrong_file_uploaded',
    title: { hinglish: 'GALAT FILE UPLOAD HO GAYI!', en: 'WRONG FILE UPLOADED!' },
    subtitle: { hinglish: 'Portal Draft Disaster', en: 'Submission Portal Mishap' },
    description: {
      hinglish:
        'Loverboy ne galti se pichle hafte wala blank zip file draft portal par upload kar diya!',
      en: 'Loverboy accidentally uploaded last week\'s half-empty zip file to the draft portal!'
    },
    chatPanic: {
      hinglish: 'guys I think I uploaded the wrong file... sorry bro!!',
      en: 'guys I think I uploaded the wrong file... my bad!!'
    },
    choices: [
      {
        id: 'repackage_clean',
        label: { hinglish: 'Clean build repackage karke replace karo (-30m)', en: 'Repackage & replace cleanly (-30m)' },
        consequenceNote: {
          hinglish: '30 min lage par sahi version upload ho gaya.',
          en: 'Took 30 minutes, but the real build is safely uploaded.'
        },
        timeCost: 30,
        effects: { coordination: 6, energy: -6 }
      },
      {
        id: 'quick_patch',
        label: { hinglish: 'Jaldi se sirf slides replace karo (-20m)', en: 'Quick-patch only the slides (-20m)' },
        consequenceNote: {
          hinglish: 'Time bacha par coordination aur morale par hit pada.',
          en: 'Saved time, though coordination took a hit.'
        },
        timeCost: 20,
        effects: { coordination: -8, morale: -6 }
      }
    ]
  },
  {
    id: 'ppt_corruption',
    title: { hinglish: 'PPT FILE CORRUPT HO GAYI!', en: 'PPT FILE CORRUPTED!' },
    subtitle: { hinglish: 'PowerPoint Refuses To Open', en: 'Presentation File Error' },
    description: {
      hinglish:
        'Main presentation file open hi nahi ho rahi — "File cannot be read" error aa raha hai!',
      en: 'The main presentation file refuses to open — throwing a corrupted archive error!'
    },
    chatPanic: {
      hinglish: 'presentation khul nahi rahi bro, blank error aa raha hai!',
      en: 'the presentation will not open bro, it says file corrupted!'
    },
    choices: [
      {
        id: 'recover_slides',
        label: { hinglish: 'Backup cache se slides rebuild karo (-35m)', en: 'Rebuild slides from local cache (-35m)' },
        consequenceNote: {
          hinglish: '35 min lage par poori deck bach gayi!',
          en: 'Took 35 minutes, and you rescued the whole deck!'
        },
        timeCost: 35,
        effects: { energy: -8, focus: -6, trust: 6 }
      },
      {
        id: 'minimal_deck',
        label: { hinglish: 'Minimal 6-slide backup banao (-20m, -10% PPT)', en: 'Switch to a minimal backup (-20m, -10% Slides)' },
        consequenceNote: {
          hinglish: 'Jaldi ho gaya par PPT progress 10% peeche chali gayi.',
          en: 'Fast recovery, though presentation progress dropped 10%.'
        },
        timeCost: 20,
        effects: { morale: -6 },
        taskPenalty: { taskId: 'presentation', amount: -10 }
      }
    ]
  },
  {
    id: 'wrong_group_chat',
    title: { hinglish: 'GALAT GROUP CHAT LEAK!', en: 'WRONG GROUP CHAT MESSAGE!' },
    subtitle: { hinglish: 'Faculty Group Incident', en: 'Official Group Mishap' },
    description: {
      hinglish:
        'Kisi ne hostel ka "kal viva mein jugaad chalayenge" meme galti se Official Faculty Group mein bhej diya!',
      en: 'Someone accidentally dropped a "we will wing tomorrow\'s viva" meme into the Official Faculty Group!'
    },
    chatPanic: {
      hinglish: 'DELETE FOR EVERYONE DABA JALDI!! SIR ONLINE HAIN!!',
      en: 'HIT DELETE FOR EVERYONE NOW!! PROFESSOR IS TYPING!!'
    },
    choices: [
      {
        id: 'damage_control',
        label: { hinglish: 'Turant delete & polite clarification bhejo (-20m)', en: 'Delete & send polite clarification (-20m)' },
        consequenceNote: {
          hinglish: 'Sir ne sirf "Thumbs up" diya — crisis survived!',
          en: 'Professor replied with a single thumbs up — crisis survived!'
        },
        timeCost: 20,
        effects: { focus: -5, coordination: 4, morale: 4 }
      },
      {
        id: 'pretend_nothing',
        label: { hinglish: 'Kuch mat bolo, bas code par wapas lago (-10m)', en: 'Say nothing and hide behind code (-10m)' },
        consequenceNote: {
          hinglish: 'Poora room has pada par thoda awkward tension reh gaya.',
          en: 'The room laughed hysterically, though tomorrow\'s viva will be spicy.'
        },
        timeCost: 10,
        effects: { morale: 8, coordination: -8 }
      }
    ]
  },
  {
    id: 'task_betrayal',
    title: { hinglish: 'TASK MISUNDERSTANDING!', en: 'MAJOR TASK MISUNDERSTANDING!' },
    subtitle: { hinglish: 'Zero Coordination Moment', en: 'Architecture Mismatch' },
    description: {
      hinglish:
        'Pata chala ki jo module 1 ghante se ban raha tha uske field names bilkul alag hain!',
      en: 'Turns out the module someone worked on for an hour uses completely different field names!'
    },
    chatPanic: {
      hinglish: 'wait... humne camelCase decide kiya tha ya snake_case?!',
      en: 'wait... did we agree on camelCase or snake_case?!'
    },
    choices: [
      {
        id: 'pair_refactor',
        label: { hinglish: 'Saath baithkar clean refactor karo (-35m)', en: 'Pair-refactor cleanly (-35m)' },
        consequenceNote: {
          hinglish: '35 min lage par integration ab clean chalega.',
          en: 'Took 35 minutes, now everything integrates cleanly.'
        },
        timeCost: 35,
        effects: { coordination: 10, energy: -8, trust: 4 }
      },
      {
        id: 'adapter_hack',
        label: { hinglish: 'Quick adapter jugaad daal do (-20m, -8% Coord)', en: 'Drop in a quick adapter hack (-20m)' },
        consequenceNote: {
          hinglish: 'Kaam chal gaya par code thoda fragile hai.',
          en: 'It runs for now, though coordination took a dip.'
        },
        timeCost: 20,
        effects: { coordination: -8, morale: -4 }
      }
    ]
  }
];
