import type { StatEffects } from '../events/randomEvents';
import type { CharacterId, Language } from '../locales/types';

export interface LocationConversationChoice {
  id: string;
  label: Record<Language, string>;
  reply: Record<Language, string>;
  effects: StatEffects;
  callbackFlag?: string;
}

export interface LocationConversationPack {
  id: 'mess_banter' | 'chai_talk' | 'terrace_talk';
  speakerId: CharacterId;
  opening: Record<Language, string>;
  callbackOpenings: Record<string, Record<Language, string>>;
  choices: LocationConversationChoice[];
}

export const LOCATION_CONVERSATIONS: Record<
  'mess_banter' | 'chai_talk' | 'terrace_talk',
  LocationConversationPack
> = {
  mess_banter: {
    id: 'mess_banter',
    speakerId: 'gamer',
    opening: {
      hinglish:
        'Bhai dal mein aaj paani kam aur confidence zyada hai! Par bhookh lagi thi toh yeh bhi 5-star lag raha hai.',
      en: 'Bro, today\'s dal is 80% water and 20% hope, but honestly when you are starving it tastes five-star.'
    },
    callbackOpenings: {
      mess_paneer_found: {
        hinglish: 'Aaj sach mein paneer ke do tukde mil gaye plate mein — yeh lucky omen hai submission ke liye!',
        en: 'We actually scored two real paneer cubes tonight — definitely a lucky omen for submission!'
      },
      saved_wifi_with_hotspot: {
        hinglish: 'Tere hotspot ke baad aaj ka gulab jamun tera hi banta hai bro, le le!',
        en: 'After your hotspot rescue earlier, you officially earned the extra dessert tonight!'
      }
    },
    choices: [
      {
        id: 'mess_joke',
        label: { hinglish: 'Mess menu par roast maro', en: 'Roast the mess menu together' },
        reply: {
          hinglish: 'Poori table has padi! Vibe Manager bola "kal hostel review 1-star pakka".',
          en: 'The whole table cracked up! Vibe Manager swore he is writing a 1-star hostel review.'
        },
        effects: { timeCost: 10, morale: 9, trust: 6 },
        callbackFlag: 'roasted_mess_food'
      },
      {
        id: 'mess_strategy',
        label: { hinglish: 'Khaate-khaate next milestone plan karo', en: 'Plan the next milestone over dinner' },
        reply: {
          hinglish: 'Steel thali ke saamne hi sprint plan lock ho gaya — mast coordination!',
          en: 'Locked in the next sprint right over steel thalis — elite coordination!'
        },
        effects: { timeCost: 10, coordination: 10, focus: 5 }
      }
    ]
  },
  chai_talk: {
    id: 'chai_talk',
    speakerId: 'vibeManager',
    opening: {
      hinglish:
        'Cutting chai haath mein hai, shaam ki hawa chal rahi hai — bol aaj kis mode mein baat karni hai?',
      en: 'Cutting chai in hand, evening breeze kicking in — what kind of conversation are we having tonight?'
    },
    callbackOpenings: {
      roasted_mess_food: {
        hinglish: 'Mess ke dal ke baad yeh adrak chai literal amrit lag rahi hai bhai!',
        en: 'After that hostel mess dal, this ginger chai tastes like pure magic!'
      },
      midnight_philosophy: {
        hinglish: 'Room 204 ka 2 AM philosophy session ab tapri par continue hoga!',
        en: 'Continuing our Room 204 philosophy session live from the chai tapri!'
      }
    },
    choices: [
      {
        id: 'chai_gossip',
        label: { hinglish: 'Campus Gossip: doosre groups ka kya haal hai?', en: 'Gossip: How are other project groups doing?' },
        reply: {
          hinglish:
            'Loverboy bola topper group ka bhi frontend phata pada hai! Sun kar sabko sukoon mila.',
          en: 'Loverboy heard even the topper group\'s frontend is broken! Instant relief for everyone.'
        },
        effects: { timeCost: 15, morale: 12, trust: 7 },
        callbackFlag: 'chai_gossip'
      },
      {
        id: 'chai_roast',
        label: { hinglish: 'Playful Roast: group ki best bloopers', en: 'Playful Roast: Squad\'s funniest bloopers' },
        reply: {
          hinglish:
            'FINAL_PPT_v3_pakka aur Gamer ke "last match" par full comedy chali — sabka mood mast ho gaya!',
          en: 'Everyone roasted FINAL_PPT_v3 and Gamer\'s "one last match" — pure laughs all around!'
        },
        effects: { timeCost: 15, morale: 10, trust: 9, energy: 5 },
        callbackFlag: 'chai_roast'
      },
      {
        id: 'chai_philosophy',
        label: { hinglish: 'Philosophical Mode: college life & dosti', en: 'Philosophical Mode: College life & friendship' },
        reply: {
          hinglish:
            'Vibe Manager bola: "3 saal baad grade koi yaad nahi rakhega, par yeh chai tapri wali raat yaad rahegi."',
          en: 'Vibe Manager smiled: "In three years nobody will remember the rubric, only tonight at this tapri."'
        },
        effects: { timeCost: 20, morale: 15, trust: 12, coordination: 6 },
        callbackFlag: 'chai_philosophy'
      }
    ]
  },
  terrace_talk: {
    id: 'terrace_talk',
    speakerId: 'loverboy',
    opening: {
      hinglish:
        'Yahan upar kitni shaanti hai na... neeche sab panic mein hain, par yahan lagta hai sab ho jayega.',
      en: 'It is so quiet up here... downstairs feels chaotic, but up here it actually feels like we will pull this off.'
    },
    callbackOpenings: {
      chai_philosophy: {
        hinglish: 'Tapri par jo baat hui thi woh sach thi yaar — tumhare bina yeh group kab ka toot gaya hota.',
        en: 'What we said at the chai tapri was true — without you holding us together, this squad would have folded.'
      },
      gamer_clutch_fix: {
        hinglish: 'Gamer ne aaj jis tarah woh bug fix kiya, sach mein laga apni team mein dum hai.',
        en: 'Seeing Gamer clutch that bug fix earlier reminded me this team actually has serious talent.'
      }
    },
    choices: [
      {
        id: 'terrace_sincere',
        label: { hinglish: '"Hum chaaron milkar nikaal lenge yaar."', en: '"All four of us are going to pull this off."' },
        reply: {
          hinglish:
            'Loverboy halka sa muskuraya: "Pakka. Kal subah presentation mein poora jaan laga dunga, promise."',
          en: 'Loverboy smiled quietly: "Count on it. I am giving tomorrow\'s presentation everything I have."'
        },
        effects: { timeCost: 15, morale: 14, trust: 14, focus: 10 },
        callbackFlag: 'terrace_promise'
      },
      {
        id: 'terrace_quiet',
        label: { hinglish: 'Chupchaap sunset dekho aur saans lo', en: 'Watch the sunset in comfortable silence' },
        reply: {
          hinglish:
            'Koi kuch nahi bola, bas thandi hawa chalti rahi. Sar ka bojh ekdum halka ho gaya.',
          en: 'Nobody said a word — just the warm evening breeze. Your head feels completely clear again.'
        },
        effects: { timeCost: 15, energy: 16, focus: 16, morale: 10 },
        callbackFlag: 'terrace_silence'
      }
    ]
  }
};
