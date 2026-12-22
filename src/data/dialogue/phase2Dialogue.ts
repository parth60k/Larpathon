import type { CharacterReactionAnim } from '../../game/events/GameBus';
import type { MoodId } from '../../game/systems/GameState';
import type { StatEffects } from '../events/randomEvents';
import type { ChoiceStyle, Language, TeammateId } from '../locales/types';

export interface TeammateChoiceOutcome {
  style: ChoiceStyle;
  playerLine: Record<Language, string>;
  reply: Record<Language, string>;
  playerAnim: CharacterReactionAnim;
  npcAnim: CharacterReactionAnim;
  resultingEmotion: MoodId;
  effects: StatEffects;
  teammateEnergyDelta: number;
  teammateTrustDelta: number;
  bonusProgressOnAssignedTask?: number;
}

export interface TeammateDialogueConfig {
  id: TeammateId;
  greetings: Record<MoodId, Record<Language, string>>;
  callbackLines: Record<string, Record<Language, string>>;
  choices: Record<ChoiceStyle, TeammateChoiceOutcome>;
}

export const TEAMMATE_DIALOGUES: Record<TeammateId, TeammateDialogueConfig> = {
  gamer: {
    id: 'gamer',
    greetings: {
      excited: {
        hinglish: 'Yo! Match clutch ho gaya — ab bol kaunsa backend bug udana hai?',
        en: 'Yo! Just clutched my game — point me at whatever backend bug needs squashing!'
      },
      happy: {
        hinglish: 'Aaj dimaag full FPS par chal raha hai bro. Bol kya status hai?',
        en: 'Brain is running at full FPS tonight, bro. What is the status?'
      },
      relaxed: {
        hinglish: 'Thoda chill ho gaya hoon ab. Saath mein code dekhte hain.',
        en: 'Feeling way more settled now. Let us look at the code together.'
      },
      neutral: {
        hinglish:
          'Bas 3 minute bro, queue chal raha hai... aur haan, backend ka promise bhi election manifesto jaisa ho gaya hai, abhi fix karta hoon.',
        en: 'Give me three minutes bro, queue is popping... and yeah, my backend promise aged like an election manifesto, fixing it right after.'
      },
      annoyed: {
        hinglish: 'Bhai itna mat chilla, main kar raha hoon backend! Har 5 minute mein ping mat kar.',
        en: 'Bro stop nagging me, I am working on the backend! Do not ping me every five minutes.'
      },
      stressed: {
        hinglish: 'Aankhein jal rahi hain yaar... abhi console errors bhi blurry dikh rahe hain.',
        en: 'My eyes are burning man... even the stack traces look blurry right now.'
      },
      disappointed: {
        hinglish: 'Tujhe lagta hai main kuch kar hi nahi raha na? Theek hai bhai, dekh le.',
        en: 'You really think I am not contributing anything, huh? Fine, whatever.'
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
        playerLine: {
          hinglish: '"Bhai, tu jab lock in karta hai na toh sabse tez bug tu hi todta hai. Chal dikha de."',
          en: '"Bro, when you actually lock in, you squash bugs faster than anyone here. Show us."'
        },
        reply: {
          hinglish: 'Haha theek hai bhai, tere liye speedrun kar deta hoon database ka!',
          en: 'Haha alright bro, I will speedrun this database for you!'
        },
        playerAnim: 'smile',
        npcAnim: 'excited',
        resultingEmotion: 'excited',
        effects: { timeCost: 15, morale: 6, trust: 6, coordination: 4 },
        teammateEnergyDelta: 6,
        teammateTrustDelta: 6,
        bonusProgressOnAssignedTask: 10
      },
      roast: {
        style: 'roast',
        playerLine: {
          hinglish: '"Almost done ka matlab kya hota hai? Code bhi almost likha hai kya, Bronze rank?"',
          en: '"What does almost done even mean? Is the backend also Bronze rank right now?"'
        },
        reply: {
          hinglish: 'Oye! Bronze rank bol diya?! Ab dekh 10 minute mein API live karke dikhata hoon!',
          en: 'Whoa, did you just call my code Bronze rank?! Watch me ship this API right now!'
        },
        playerAnim: 'tease',
        npcAnim: 'laugh',
        resultingEmotion: 'happy',
        effects: { timeCost: 15, morale: 5, trust: 6, coordination: 3 },
        teammateEnergyDelta: 10,
        teammateTrustDelta: 7,
        bonusProgressOnAssignedTask: 16
      },
      pressure: {
        style: 'pressure',
        playerLine: {
          hinglish: '"Dekh, agar aaj yeh push nahi hua toh kal presentation mein tera naam nahi lunga."',
          en: '"Look, if you do not push this tonight, I am not covering for you in tomorrow\'s viva."'
        },
        reply: {
          hinglish: 'Arre theek hai yaar, kar raha hoon push... par poora mood kharab kar diya tune.',
          en: 'Fine, fine, I am pushing the code... totally killed the vibe though.'
        },
        playerAnim: 'serious',
        npcAnim: 'annoyed',
        resultingEmotion: 'annoyed',
        effects: { timeCost: 15, morale: -8, trust: -8, coordination: -2 },
        teammateEnergyDelta: -10,
        teammateTrustDelta: -9,
        bonusProgressOnAssignedTask: 18
      },
      support: {
        style: 'support',
        playerLine: {
          hinglish: '"Chill kar, ek saath baithte hain. Main schema check karta hoon, tu routes dekh le."',
          en: '"Relax, let us sit together for ten minutes. I will review the schema while you wire the routes."'
        },
        reply: {
          hinglish: 'Thanks bro, ab lag raha hai clean ho jayega. Chal pair-program karte hain.',
          en: 'Thanks bro, that actually takes the pressure off. Let us pair on it.'
        },
        playerAnim: 'reassure',
        npcAnim: 'smile',
        resultingEmotion: 'relaxed',
        effects: { timeCost: 15, morale: 6, trust: 8, coordination: 9 },
        teammateEnergyDelta: 12,
        teammateTrustDelta: 8,
        bonusProgressOnAssignedTask: 8
      }
    }
  },
  loverboy: {
    id: 'loverboy',
    greetings: {
      excited: {
        hinglish: 'Bro slides itni clean ban rahi hain ki sir khud LinkedIn par post karenge!',
        en: 'Bro these slides are looking so clean the professor might frame them!'
      },
      happy: {
        hinglish: 'Deck ka flow set ho gaya hai! Bol, viva ke liye koi special point daalna hai?',
        en: 'The slide flow is coming together nicely! Anything specific to highlight for the viva?'
      },
      relaxed: {
        hinglish: 'Phone silent par daal diya hai — ab aaram se presentation polish karte hain.',
        en: 'Phone is on silent — let us polish this presentation properly.'
      },
      neutral: {
        hinglish: 'Haan bas ek text reply kar raha tha — bol, PPT mein kya add karna hai?',
        en: 'Just replying to one quick text — tell me what needs to go into the deck.'
      },
      annoyed: {
        hinglish: 'Yaar har baat par meri call ka mazak mat udao, main apna part time pe kar dunga.',
        en: 'Man, stop teasing me about my calls every five minutes, I will do my part.'
      },
      stressed: {
        hinglish: 'Kal viva mein bolna bhi hai aur abhi neend aa rahi hai... thoda break chahiye.',
        en: 'I have to pitch this tomorrow and I can barely keep my eyes open right now.'
      },
      disappointed: {
        hinglish: 'Mujhe laga tha hum log team hain, sirf order dene ke liye nahi.',
        en: 'I thought we were friends working together, not taking orders.'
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
        playerLine: {
          hinglish: '"Tu stage par bolta hai toh poora room sunta hai. Kal ka pitch tere bharose hai."',
          en: '"When you present, the whole room listens. Tomorrow\'s pitch is counting on your charm."'
        },
        reply: {
          hinglish:
            'Bas yahi confidence chahiye! Kal sir ke saamne aisa Modi-level speech dunga ki sab bas head nod karte rahenge.',
          en: 'That is the hype I needed! Tomorrow I will deliver a Modi-level keynote pitch so smooth the professor forgets to check the logs.'
        },
        playerAnim: 'smile',
        npcAnim: 'excited',
        resultingEmotion: 'excited',
        effects: { timeCost: 15, morale: 9, trust: 8, coordination: 5 },
        teammateEnergyDelta: 10,
        teammateTrustDelta: 8,
        bonusProgressOnAssignedTask: 14
      },
      roast: {
        style: 'roast',
        playerLine: {
          hinglish: '"Bhai, call par pitch practice kar raha tha ya sirf sorry bol raha tha?"',
          en: '"Bro, were you rehearsing our viva on that call or just saying goodnight for twenty minutes?"'
        },
        reply: {
          hinglish: 'Haha very funny... theek hai rakh diya phone side mein, ab slides dekh!',
          en: 'Haha real funny... alright, phone goes face-down, watch these slides.'
        },
        playerAnim: 'tease',
        npcAnim: 'annoyed',
        resultingEmotion: 'annoyed',
        effects: { timeCost: 15, morale: 2, trust: -4, coordination: 2 },
        teammateEnergyDelta: -2,
        teammateTrustDelta: -4,
        bonusProgressOnAssignedTask: 10
      },
      pressure: {
        style: 'pressure',
        playerLine: {
          hinglish: '"Subah 9 baje viva hai aur slides aadhi khaali hain. Abhi phone band kar."',
          en: '"The viva is at 9 AM and half the deck is blank. Put the phone away right now."'
        },
        reply: {
          hinglish: 'Haan pata hai 9 baje submission hai! Itna tension doge toh creative slides kaise banengi?',
          en: 'Yes, I know submission is at 9 AM! Stressing me out will not make the slides prettier.'
        },
        playerAnim: 'serious',
        npcAnim: 'sad',
        resultingEmotion: 'disappointed',
        effects: { timeCost: 15, morale: -9, trust: -8, coordination: -3 },
        teammateEnergyDelta: -10,
        teammateTrustDelta: -9,
        bonusProgressOnAssignedTask: 14
      },
      support: {
        style: 'support',
        playerLine: {
          hinglish: '"Main rough bullet points de deta hoon — tu unhe apne style mein story bana de."',
          en: '"I will hand you the rough technical bullets — you turn them into a killer story."'
        },
        reply: {
          hinglish: 'Solid! Tum bullet points bhej do, main unko killer pitch mein badal dunga.',
          en: 'Solid! Send me the rough bullets and I will turn them into a killer pitch.'
        },
        playerAnim: 'reassure',
        npcAnim: 'smile',
        resultingEmotion: 'relaxed',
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
      excited: {
        hinglish: 'Lo-fi chal raha hai, chai garam hai — aur research points bhi ready hain bro!',
        en: 'Lo-fi is playing, chai is hot — and the research notes are rolling in, bro!'
      },
      happy: {
        hinglish: 'Room ka aura aaj mast hai bhai! Bol, kahan help chahiye?',
        en: 'The room aura is genuinely good tonight! Where do you need a hand?'
      },
      relaxed: {
        hinglish: 'Sab smooth chal raha hai — bas thoda steady pace rakhte hain.',
        en: 'Everything is flowing smoothly — let us keep a steady pace.'
      },
      neutral: {
        hinglish: 'Bhai thoda paani pi le, tera stress level yahan tak feel ho raha hai.',
        en: 'Bro drink some water, I can feel your stress radiating across the room.'
      },
      annoyed: {
        hinglish: 'Arre sabko robot mat banao yaar, thoda chill rakhoge tabhi dimaag chalega.',
        en: 'Do not turn everyone into robots man, people think better when the vibe is calm.'
      },
      stressed: {
        hinglish: 'Mera bhi social battery 5% par aa gaya hai aaj... thoda aaram chahiye.',
        en: 'Even my social battery is down to 5% tonight... need a breather.'
      },
      disappointed: {
        hinglish: 'Kabhi kabhi lagta hai kisi ko team ki padi hi nahi, bas marks ki padi hai.',
        en: 'Sometimes it feels like nobody cares about the team anymore, only the marks.'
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
        playerLine: {
          hinglish: '"Tu hi hai jo is group ko pagal hone se bacha raha hai. Research notes bhi tere best hote hain."',
          en: '"You are the only reason this squad has not lost its mind. And your research notes always save us."'
        },
        reply: {
          hinglish: 'Ayy love the energy! Abhi saare architecture references sort kar deta hoon.',
          en: 'Ayy love that energy! Sorting out all the architecture references right now.'
        },
        playerAnim: 'smile',
        npcAnim: 'excited',
        resultingEmotion: 'excited',
        effects: { timeCost: 15, morale: 10, trust: 7, coordination: 6 },
        teammateEnergyDelta: 10,
        teammateTrustDelta: 7,
        bonusProgressOnAssignedTask: 13
      },
      roast: {
        style: 'roast',
        playerLine: {
          hinglish: '"Sirf lo-fi DJ ban ke marks milenge kya, ya research doc bhi khulega aaj?"',
          en: '"Are we getting graded on your lo-fi playlist, or are we opening the research doc tonight?"'
        },
        reply: {
          hinglish: 'Haha "sirf chai DJ" bol diya?! Ruk, abhi aisi research report dunga ki shocked reh jaoge.',
          en: 'Haha called me "just the lo-fi DJ"?! Hold my cup, watch this research section.'
        },
        playerAnim: 'tease',
        npcAnim: 'laugh',
        resultingEmotion: 'happy',
        effects: { timeCost: 15, morale: 6, trust: 4, coordination: 3 },
        teammateEnergyDelta: 4,
        teammateTrustDelta: 4,
        bonusProgressOnAssignedTask: 12
      },
      pressure: {
        style: 'pressure',
        playerLine: {
          hinglish: '"Chai baad mein — pehle requirements doc khatam kar warna sab block ho jayega."',
          en: '"Skip the chai talk — finish the requirements doc now or the whole build stays blocked."'
        },
        reply: {
          hinglish: 'Okay boss, speed badha raha hoon... par thoda insaan ki tarah bhi baat kar le.',
          en: 'Okay boss, speeding up... though talking like friends would not hurt.'
        },
        playerAnim: 'serious',
        npcAnim: 'sad',
        resultingEmotion: 'disappointed',
        effects: { timeCost: 15, morale: -10, trust: -8, coordination: -2 },
        teammateEnergyDelta: -8,
        teammateTrustDelta: -8,
        bonusProgressOnAssignedTask: 15
      },
      support: {
        style: 'support',
        playerLine: {
          hinglish: '"Sahi keh raha hai, thoda saans lete hain. Saath mein notes wrap up kar lenge."',
          en: '"You are right, let us take a breath. We will wrap up the notes together."'
        },
        reply: {
          hinglish: 'Bilkul bhai, saath mein milkar team ka morale aur notes dono sambhal lenge.',
          en: '100% bro, together we will keep both the team spirit and the notes sharp.'
        },
        playerAnim: 'reassure',
        npcAnim: 'smile',
        resultingEmotion: 'relaxed',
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
    'Corridor ke bahar Mess, Chai Tapri aur Terrace hain — abhi Room 204 mein hi project complete karo.',
  en: 'Outside the corridor are the Mess, Chai Tapri, and Terrace.'
};
