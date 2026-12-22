import type { ChoiceStyle, Language, TeammateId } from '../locales/types';
import type { StatEffects } from '../events/randomEvents';

export interface TeammateChoiceOutcome {
  style: ChoiceStyle;
  reply: Record<Language, string>;
  effects: StatEffects;
  teammateEnergyDelta: number;
  teammateTrustDelta: number;
  bonusProgressOnAssignedTask?: number;
}

export interface TeammateDialogueConfig {
  id: TeammateId;
  greetings: Record<'happy' | 'neutral' | 'irritated' | 'burnt_out', Record<Language, string>>;
  callbackLines: Record<string, Record<Language, string>>;
  choices: Record<ChoiceStyle, TeammateChoiceOutcome>;
}

export const TEAMMATE_DIALOGUES: Record<TeammateId, TeammateDialogueConfig> = {
  gamer: {
    id: 'gamer',
    greetings: {
      happy: {
        hinglish: 'Yo! Match clutch ho gaya — ab bol kaunsa backend bug udana hai?',
        en: 'Yo! Just clutched my game — tell me which backend bug needs squashing!'
      },
      neutral: {
        hinglish:
          'Bas 3 minute bro, queue chal raha hai... aur haan, backend ka promise bhi election manifesto jaisa ho gaya hai, abhi fix karta hoon.',
        en: 'Give me three minutes bro, queue is popping... and yeah, my backend promise aged like an election manifesto, fixing it right after.'
      },
      irritated: {
        hinglish: 'Bhai itna mat chilla, main kar raha hoon backend! Thoda saans lene de.',
        en: 'Bro chill with the nagging, I am working on the backend! Let me breathe.'
      },
      burnt_out: {
        hinglish: 'Aankhein jal rahi hain yaar... abhi console errors bhi blurry dikh rahe hain.',
        en: 'My eyes are burning man... even the stack traces look blurry right now.'
      }
    },
    callbackLines: {
      gamer_clutched_match: {
        hinglish: 'Dekha tha mera clutch? Aaj backend mein bhi same MVP performance dunga!',
        en: 'Saw that clutch earlier? Bringing the exact same MVP energy to the backend!'
      },
      coded_on_rgb_laptop: {
        hinglish: 'Mera RGB laptop mast chala na? FPS aur compile speed dono high!',
        en: 'My RGB laptop felt smooth, right? High FPS and fast builds!'
      }
    },
    choices: {
      motivate: {
        style: 'motivate',
        reply: {
          hinglish: 'Haha theek hai bhai, tere liye speedrun kar deta hoon database ka!',
          en: 'Haha alright bro, I will speedrun this database for you!'
        },
        effects: { timeCost: 15, morale: 6, trust: 5, coordination: 4 },
        teammateEnergyDelta: 6,
        teammateTrustDelta: 6,
        bonusProgressOnAssignedTask: 10
      },
      roast: {
        style: 'roast',
        reply: {
          hinglish: 'Oye! Bronze rank bol diya?! Ab dekh 10 minute mein API live karke dikhata hoon!',
          en: 'Whoa, did you just call my code Bronze rank?! Watch me ship this API right now!'
        },
        effects: { timeCost: 15, morale: 5, trust: 6, coordination: 3 },
        teammateEnergyDelta: 10,
        teammateTrustDelta: 7,
        bonusProgressOnAssignedTask: 16
      },
      pressure: {
        style: 'pressure',
        reply: {
          hinglish: 'Arre theek hai yaar, kar raha hoon push... par mood off kar diya tune.',
          en: 'Fine, fine, I am pushing the code... totally killed the vibe though.'
        },
        effects: { timeCost: 15, morale: -8, trust: -7, coordination: -2 },
        teammateEnergyDelta: -10,
        teammateTrustDelta: -8,
        bonusProgressOnAssignedTask: 18
      },
      support: {
        style: 'support',
        reply: {
          hinglish: 'Thanks bro, agar tu schema check kar le toh main routes smoothly jod dunga.',
          en: 'Thanks bro, if you review the schema with me I will wire up the routes cleanly.'
        },
        effects: { timeCost: 15, morale: 5, trust: 7, coordination: 9 },
        teammateEnergyDelta: 12,
        teammateTrustDelta: 8,
        bonusProgressOnAssignedTask: 8
      }
    }
  },
  loverboy: {
    id: 'loverboy',
    greetings: {
      happy: {
        hinglish: 'Bro slides itni clean ban rahi hain ki sir khud LinkedIn par post karenge!',
        en: 'Bro these slides are looking so clean the professor might frame them!'
      },
      neutral: {
        hinglish: 'Haan bas ek text reply kar raha tha — bol, PPT mein kya add karna hai?',
        en: 'Just replying to one quick text — tell me what needs to go into the deck.'
      },
      irritated: {
        hinglish: 'Yaar har baat par meri call ka mazak mat udao, main apna part time pe kar dunga.',
        en: 'Man, stop teasing me about my calls every five minutes, I will do my part.'
      },
      burnt_out: {
        hinglish: 'Kal viva mein bolna bhi hai aur abhi neend aa rahi hai... thoda break chahiye.',
        en: 'I have to pitch this tomorrow and I can barely keep my eyes open right now.'
      }
    },
    callbackLines: {
      teased_loverboy_call: {
        hinglish: 'Ab phone silent par daal diya hai pakka! Slides par full focus hai.',
        en: 'Phone is officially on silent now! Full focus on the presentation.'
      },
      cleaned_ppt_chaos: {
        hinglish: 'Master PPT clean ho gayi toh ab formatting karne mein maza aa raha hai!',
        en: 'Now that we have one clean master deck, polishing the slides is actually fun!'
      }
    },
    choices: {
      motivate: {
        style: 'motivate',
        reply: {
          hinglish:
            'Bas yahi confidence chahiye! Kal sir ke saamne aisa Modi-level speech dunga ki sab bas head nod karte rahenge.',
          en: 'That is the hype I needed! Tomorrow I will deliver a Modi-level keynote pitch so smooth the professor forgets to check the logs.'
        },
        effects: { timeCost: 15, morale: 9, trust: 7, coordination: 5 },
        teammateEnergyDelta: 10,
        teammateTrustDelta: 8,
        bonusProgressOnAssignedTask: 14
      },
      roast: {
        style: 'roast',
        reply: {
          hinglish: 'Haha very funny... theek hai rakh diya phone side mein, ab slides dekh!',
          en: 'Haha real funny... alright, phone goes face-down, watch these slides.'
        },
        effects: { timeCost: 15, morale: 2, trust: -4, coordination: 2 },
        teammateEnergyDelta: -2,
        teammateTrustDelta: -4,
        bonusProgressOnAssignedTask: 10
      },
      pressure: {
        style: 'pressure',
        reply: {
          hinglish: 'Haan pata hai 9 baje submission hai! Itna tension doge toh creative slides kaise banengi?',
          en: 'Yes, I know submission is at 9 AM! Stressing me out will not make the slides prettier.'
        },
        effects: { timeCost: 15, morale: -9, trust: -8, coordination: -3 },
        teammateEnergyDelta: -10,
        teammateTrustDelta: -9,
        bonusProgressOnAssignedTask: 14
      },
      support: {
        style: 'support',
        reply: {
          hinglish: 'Solid! Tum bullet points bhej do, main unko killer pitch mein badal dunga.',
          en: 'Solid! Send me the rough bullets and I will turn them into a killer pitch.'
        },
        effects: { timeCost: 15, morale: 7, trust: 8, coordination: 10 },
        teammateEnergyDelta: 10,
        teammateTrustDelta: 9,
        bonusProgressOnAssignedTask: 11
      }
    }
  },
  vibeManager: {
    id: 'vibeManager',
    greetings: {
      happy: {
        hinglish: 'Lo-fi chal raha hai, chai garam hai — aur research points bhi ready hain bro!',
        en: 'Lo-fi is playing, chai is hot — and the research notes are rolling in, bro!'
      },
      neutral: {
        hinglish: 'Bhai thoda paani pi le, tera stress level yahan tak feel ho raha hai.',
        en: 'Bro drink some water, I can feel your stress radiating across the room.'
      },
      irritated: {
        hinglish: 'Arre sabko robot mat banao yaar, thoda chill rakhoge tabhi dimaag chalega.',
        en: 'Do not turn everyone into robots man, people think better when the vibe is calm.'
      },
      burnt_out: {
        hinglish: 'Mera bhi social battery 5% par aa gaya hai aaj... thoda aaram chahiye.',
        en: 'Even my social battery is down to 5% tonight... need a breather.'
      }
    },
    callbackLines: {
      midnight_philosophy: {
        hinglish: 'Woh 2 AM philosophy talk ke baad room ka aura alag hi level par hai!',
        en: 'After that 2 AM philosophy talk, the room aura is genuinely elite!'
      },
      saved_wifi_with_hotspot: {
        hinglish: 'Tere hotspot ne aaj poora group bacha liya — respect hai bhai!',
        en: 'Your mobile hotspot literally saved the whole squad tonight — respect!'
      }
    },
    choices: {
      motivate: {
        style: 'motivate',
        reply: {
          hinglish: 'Ayy love the energy! Abhi saare architecture references sort kar deta hoon.',
          en: 'Ayy love that energy! Sorting out all the architecture references right now.'
        },
        effects: { timeCost: 15, morale: 10, trust: 7, coordination: 6 },
        teammateEnergyDelta: 10,
        teammateTrustDelta: 7,
        bonusProgressOnAssignedTask: 13
      },
      roast: {
        style: 'roast',
        reply: {
          hinglish: 'Haha "sirf chai manager" bol diya?! Ruk, abhi aisi research report dunga ki shocked reh jaoge.',
          en: 'Haha called me "just the chai guy"?! Hold my cup, watch this research section.'
        },
        effects: { timeCost: 15, morale: 6, trust: 4, coordination: 3 },
        teammateEnergyDelta: 4,
        teammateTrustDelta: 4,
        bonusProgressOnAssignedTask: 12
      },
      pressure: {
        style: 'pressure',
        reply: {
          hinglish: 'Okay boss, speed badha raha hoon... par thoda chill bhi zaroori hai.',
          en: 'Okay boss, speeding up... though a tiny bit of chill would not hurt.'
        },
        effects: { timeCost: 15, morale: -10, trust: -7, coordination: -2 },
        teammateEnergyDelta: -8,
        teammateTrustDelta: -7,
        bonusProgressOnAssignedTask: 15
      },
      support: {
        style: 'support',
        reply: {
          hinglish: 'Bilkul bhai, saath mein milkar team ka morale aur notes dono sambhal lenge.',
          en: '100% bro, together we will keep both the team spirit and the notes sharp.'
        },
        effects: { timeCost: 15, morale: 12, trust: 9, coordination: 9 },
        teammateEnergyDelta: 14,
        teammateTrustDelta: 9,
        bonusProgressOnAssignedTask: 10
      }
    }
  }
};

export const DOOR_TEASER_TEXT: Record<Language, string> = {
  hinglish:
    'Corridor ke bahar Mess, Chai Tapri aur Terrace hain — yeh sab locations Phase 3 mein unlock hongi! Abhi Room 204 mein hi project complete karo.',
  en: 'Outside the corridor are the Mess, Chai Tapri, and Terrace — those locations unlock in Phase 3! For now, finish the project right here in Room 204.'
};
