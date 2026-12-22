import type { Language, TaskId } from '../locales/types';

export type FacultyBombId =
  | 'ppt_format_change'
  | 'one_more_feature'
  | 'title_changed'
  | 'extra_slides'
  | 'live_demo_mandatory';

export interface FacultyBombChoice {
  id: string;
  label: Record<Language, string>;
  outcomeText: Record<Language, string>;
  timeCost: number;
  taskAdjust?: { taskId: TaskId; amount: number };
  moraleDelta?: number;
  coordDelta?: number;
  acceptsGradePenalty: boolean;
}

export interface FacultyBombDefinition {
  id: FacultyBombId;
  title: Record<Language, string>;
  announcement: Record<Language, string>;
  groupChatPanic: Record<Language, string>;
  choices: FacultyBombChoice[];
}

export const FACULTY_BOMBS: FacultyBombDefinition[] = [
  {
    id: 'ppt_format_change',
    title: {
      hinglish: 'FACULTY NOTICE: PPT Format Badal Gaya!',
      en: 'FACULTY NOTICE: Presentation Format Changed!'
    },
    announcement: {
      hinglish:
        '"Students, please follow the revised university PPT template shared just now. Old formats will lose marks."',
      en: '"Students, please follow the revised university presentation format shared just now. Old templates will be penalized."'
    },
    groupChatPanic: {
      hinglish: 'BRO SUBAH 9 BAJE SUBMISSION HAI AUR AB TEMPLATE BADAL DIYA?!',
      en: 'BRO SUBMISSION IS AT 9 AM AND THEY JUST CHANGED THE TEMPLATE?!'
    },
    choices: [
      {
        id: 'reformat_clean',
        label: { hinglish: 'Poori PPT naye template mein shift karo (-35m)', en: 'Migrate slides to new template (-35m)' },
        outcomeText: {
          hinglish: '35 minute lage par nayi template ekdum crisp aur rubric-compliant hai!',
          en: 'Took 35 minutes, and the deck now matches the revised rubric cleanly!'
        },
        timeCost: 35,
        taskAdjust: { taskId: 'presentation', amount: -8 },
        coordDelta: 6,
        acceptsGradePenalty: false
      },
      {
        id: 'delegate_loverboy',
        label: { hinglish: 'Loverboy ke saath milkar fast format karo (-20m)', en: 'Split reformatting with Loverboy (-20m)' },
        outcomeText: {
          hinglish: 'Tezi se format ho gaya — thoda morale kharch hua par penalty bach gayi!',
          en: 'Reformatted fast together — tired, but zero grade penalty!'
        },
        timeCost: 20,
        taskAdjust: { taskId: 'presentation', amount: -12 },
        moraleDelta: -6,
        acceptsGradePenalty: false
      },
      {
        id: 'ignore_template',
        label: { hinglish: 'Purana template hi rehne do (0m, Grade risk)', en: 'Keep current slides (0m, Grade penalty risk)' },
        outcomeText: {
          hinglish: 'Time bacha liya, par viva mein format par marks kat sakte hain.',
          en: 'Saved precious time, though the professor may dock marks for formatting.'
        },
        timeCost: 0,
        acceptsGradePenalty: true
      }
    ]
  },
  {
    id: 'one_more_feature',
    title: {
      hinglish: 'FACULTY NOTICE: Ek Extra Feature Compulsory!',
      en: 'FACULTY NOTICE: One Additional Feature Required!'
    },
    announcement: {
      hinglish:
        '"Your project demonstration tomorrow must include one additional interactive feature beyond the base scope."',
      en: '"Your project demonstration tomorrow must include one additional interactive feature beyond the base scope."'
    },
    groupChatPanic: {
      hinglish: 'ek aur feature?! humara base feature abhi console mein ro raha hai!',
      en: 'one more feature?! our base feature is barely holding together!'
    },
    choices: [
      {
        id: 'build_clean_feature',
        label: { hinglish: 'Ek chhota crisp feature abhi add karo (-40m)', en: 'Implement a compact extra feature (-40m)' },
        outcomeText: {
          hinglish: 'Gamer ke saath milkar mast extra feature jod diya — viva safe!',
          en: 'Shipped a crisp extra feature with Gamer — viva requirement met!'
        },
        timeCost: 40,
        taskAdjust: { taskId: 'integration', amount: -8 },
        coordDelta: 8,
        acceptsGradePenalty: false
      },
      {
        id: 'smart_demo_polish',
        label: { hinglish: 'Existing flow ko hi smartly highlight karo (-20m)', en: 'Polish existing flow as the highlight (-20m)' },
        outcomeText: {
          hinglish: 'Smart presentation framing se requirement cover ho gayi!',
          en: 'Smart framing covered the requirement without breaking the build!'
        },
        timeCost: 20,
        moraleDelta: -5,
        acceptsGradePenalty: false
      },
      {
        id: 'skip_feature',
        label: { hinglish: 'Skip karo aur core project bachao (0m, Grade risk)', en: 'Skip it and protect core build (0m, Grade risk)' },
        outcomeText: {
          hinglish: 'Core build stable raha, par extra feature ke marks risk par hain.',
          en: 'Core build stayed stable, though extra-feature marks are at risk.'
        },
        timeCost: 0,
        acceptsGradePenalty: true
      }
    ]
  },
  {
    id: 'extra_slides',
    title: {
      hinglish: 'FACULTY NOTICE: Architecture & Future Scope Slides Add Karo!',
      en: 'FACULTY NOTICE: Additional Architecture & Future Scope Slides!'
    },
    announcement: {
      hinglish:
        '"Every group must add dedicated Architecture, Workflow, and Future Scope slides before morning submission."',
      en: '"Every group must add dedicated Architecture, Workflow, and Future Scope slides before morning submission."'
    },
    groupChatPanic: {
      hinglish: 'future scope?? hamara khud ka kal subah ka scope clear nahi hai!',
      en: 'future scope?? we barely know our own scope for 9 AM!'
    },
    choices: [
      {
        id: 'add_all_three',
        label: { hinglish: 'Teeno slides clean diagram ke saath banao (-30m)', en: 'Create all three slides cleanly (-30m)' },
        outcomeText: {
          hinglish: 'Architecture aur future scope slides mast ban gayin!',
          en: 'All three required slides are in and looking clean!'
        },
        timeCost: 30,
        coordDelta: 6,
        acceptsGradePenalty: false
      },
      {
        id: 'quick_bullets',
        label: { hinglish: 'Short bullet slides daal do (-15m)', en: 'Drop in concise bullet slides (-15m)' },
        outcomeText: {
          hinglish: 'Minimal hai par checklist tick ho gayi!',
          en: 'Minimal, but every required heading is covered!'
        },
        timeCost: 15,
        taskAdjust: { taskId: 'presentation', amount: -6 },
        acceptsGradePenalty: false
      },
      {
        id: 'ignore_slides',
        label: { hinglish: 'Abhi time nahi hai, skip karo (0m, Grade risk)', en: 'No time left, skip them (0m, Grade risk)' },
        outcomeText: {
          hinglish: 'Code par time bacha liya, par slides incomplete rahengi.',
          en: 'Saved time for code, though the missing slides may cost marks.'
        },
        timeCost: 0,
        acceptsGradePenalty: true
      }
    ]
  },
  {
    id: 'live_demo_mandatory',
    title: {
      hinglish: 'FACULTY NOTICE: Live Demo Compulsory!',
      en: 'FACULTY NOTICE: Live End-to-End Demo Mandatory!'
    },
    announcement: {
      hinglish:
        '"Recorded videos will not be accepted. Every group must run a live end-to-end demo in class."',
      en: '"Recorded videos will not be accepted. Every group must run a live end-to-end demo in class."'
    },
    groupChatPanic: {
      hinglish: 'NO RECORDED VIDEO?! bhai localhost par bhagwan bharose chalana padega!',
      en: 'NO RECORDED VIDEO?! bro we are running live on localhost prayers!'
    },
    choices: [
      {
        id: 'rehearse_demo',
        label: { hinglish: 'Full dry-run aur seed data test karo (-30m)', en: 'Run a full live dry-run & seed test (-30m)' },
        outcomeText: {
          hinglish: 'Live demo flow rock-solid ho gaya — kal crash nahi hoga!',
          en: 'Live demo path tested end-to-end — zero crash surprises tomorrow!'
        },
        timeCost: 30,
        coordDelta: 8,
        acceptsGradePenalty: false
      },
      {
        id: 'happy_path_only',
        label: { hinglish: 'Sirf happy-path demo lock karo (-15m)', en: 'Lock down the happy-path flow (-15m)' },
        outcomeText: {
          hinglish: 'Happy path smooth hai — bas sir off-script click na karein!',
          en: 'Happy path is smooth — just pray the professor stays on script!'
        },
        timeCost: 15,
        moraleDelta: -4,
        acceptsGradePenalty: false
      },
      {
        id: 'wing_live',
        label: { hinglish: 'Direct class mein dekh lenge (0m, Grade risk)', en: 'Wing it live in class (0m, Grade risk)' },
        outcomeText: {
          hinglish: 'Risky move — live demo mein bug aane ka chance rahega.',
          en: 'Bold gamble — live demo stability is now on a knife-edge.'
        },
        timeCost: 0,
        acceptsGradePenalty: true
      }
    ]
  }
];
