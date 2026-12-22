import type { Language } from '../../data/locales';
import { gameState } from './GameState';
import { getOverallProjectCompletion } from './TaskSystem';

export type EndingId = 'absolute_cinema' | 'barely_submitted' | 'chai_fellowship' | 'blame_game';

export interface EndingOutcome {
  id: EndingId;
  grade: string;
  completion: number;
  timeRemaining: number;
  morale: number;
  coordination: number;
  title: Record<Language, string>;
  professorLine: Record<Language, string>;
  teamReaction: Record<Language, string>;
  narrative: Record<Language, string>;
}

const ENDING_COPY: Record<
  EndingId,
  {
    grade: string;
    title: Record<Language, string>;
    professorLine: Record<Language, string>;
    teamReaction: Record<Language, string>;
    narrative: Record<Language, string>;
  }
> = {
  absolute_cinema: {
    grade: 'A+',
    title: {
      hinglish: 'Absolute Cinema',
      en: 'Absolute Cinema'
    },
    professorLine: {
      hinglish:
        '"Impressive live demo, clean architecture, aur chaaron ko apna part aata hai. Full marks!"',
      en: '"Impressive live demo, clean architecture, and all four of you actually know your code. Full marks!"'
    },
    teamReaction: {
      hinglish:
        'Loverboy ne mic drop smile di, Gamer ne fist-bump maara, aur Vibe Manager bola "Aaj ki chai meri taraf se!"',
      en: 'Loverboy flashes a victory grin, Gamer fist-bumps you, and Vibe Manager calls a celebratory chai run.'
    },
    narrative: {
      hinglish:
        '30 marks ka project tha, par tum chaaron ne milkar poori class ka standard set kar diya. Rare hostel miracle.',
      en: 'It started as a chaotic 30-mark assignment, and somehow all four of you pulled off the smoothest demo in the batch.'
    }
  },
  barely_submitted: {
    grade: 'B',
    title: {
      hinglish: 'Barely Submitted',
      en: 'Barely Submitted'
    },
    professorLine: {
      hinglish:
        '"Thode bugs hain aur sabki aankhon ke neeche dark circles hain, par chal raha hai. Pass."',
      en: '"A few rough edges and you all look deeply sleep-deprived, but the build runs. Solid pass."'
    },
    teamReaction: {
      hinglish:
        'Classroom ke bahar nikalte hi sabne lambi saans li — "Bas submit ho gaya, ab 14 ghante sona hai."',
      en: 'The second you step out into the corridor, everyone exhales in unison: "Submitted. Now let us sleep for fourteen hours."'
    },
    narrative: {
      hinglish:
        'Kuch jugaad, kuch caffeine, aur aakhri ghante ki mehnat — clean nahi tha, par deadline jeet li.',
      en: 'Held together by duct tape, instant noodles, and sheer stubbornness — not pretty, but you beat the clock.'
    }
  },
  chai_fellowship: {
    grade: 'C',
    title: {
      hinglish: 'Chai Fellowship',
      en: 'Chai Fellowship'
    },
    professorLine: {
      hinglish:
        '"Project aadha adhoora hai... par tum chaaron ki team spirit dekh kar lagta hai dosti mein A+ hai."',
      en: '"The build is half-finished... though I have rarely seen a group this weirdly united during a disaster."'
    },
    teamReaction: {
      hinglish:
        'Vibe Manager has ke bola: "Marks aate jaate rahenge bro, par yeh raat kabhi nahi bhoolenge."',
      en: 'Vibe Manager laughs softly: "Grades fade in a semester, bro. Last night at the tapri stays forever."'
    },
    narrative: {
      hinglish:
        'Deadline chhoot gayi aur slides adhoori rahin, par Room 204 ki dosti aur strong ho gayi.',
      en: 'The rubric took a hit after too many detours, yet the four of you walk out closer than ever.'
    }
  },
  blame_game: {
    grade: 'D',
    title: {
      hinglish: 'Blame Game',
      en: 'Blame Game'
    },
    professorLine: {
      hinglish:
        '"Projector par sirf localhost error dikh raha hai. Agle hafte re-evaluation ke liye aana."',
      en: '"The projector is showing a blank localhost error. See me next week for a re-evaluation."'
    },
    teamReaction: {
      hinglish:
        'Awkward silence. Gamer floor dekh raha hai, Loverboy bol raha hai "main toh PPT bana raha tha", aur sab thake hue hain.',
      en: 'Painful silence. Gamer stares at the floor, Loverboy mutters about the slides, and nobody wants to talk yet.'
    },
    narrative: {
      hinglish:
        'Coordination toot gaya aur deadline bhaag gayi. Coalition government bhi isse better chalti.',
      en: 'Coordination broke down and the clock ran out. Even a shaky coalition alliance would have shipped more cleanly.'
    }
  }
};

export function evaluateEnding(forceEndingId?: EndingId): EndingOutcome {
  const s = gameState.getState();
  const completion = getOverallProjectCompletion();
  const integrationDone = s.tasks.integration.progress >= 75;
  const facultyPenalty = s.facultyBomb.penaltyApplied;

  let id: EndingId;
  if (forceEndingId) {
    id = forceEndingId;
  } else if (
    !facultyPenalty &&
    completion >= 85 &&
    integrationDone &&
    s.team.coordination >= 55 &&
    s.team.morale >= 50
  ) {
    id = 'absolute_cinema';
  } else if (completion >= (facultyPenalty ? 75 : 60)) {
    id = 'barely_submitted';
  } else if (s.team.morale >= 65 && s.team.trust >= 60) {
    id = 'chai_fellowship';
  } else {
    id = 'blame_game';
  }

  const copy = ENDING_COPY[id];
  return {
    id,
    grade: copy.grade,
    completion,
    timeRemaining: s.timeRemaining,
    morale: s.team.morale,
    coordination: s.team.coordination,
    title: copy.title,
    professorLine: copy.professorLine,
    teamReaction: copy.teamReaction,
    narrative: copy.narrative
  };
}
