import type { CharacterId, InteractableId, Language } from '../locales/types';

export type DialogueMood = 'happy' | 'neutral' | 'irritated' | 'playful' | 'thoughtful';

export interface DialogueBeat {
  speakerId: CharacterId;
  mood: DialogueMood;
  text: Record<Language, string>;
}

export interface Phase1DialoguePack {
  interactableId: InteractableId;
  beats: DialogueBeat[];
}

export const PHASE1_DIALOGUES: Partial<Record<InteractableId, Phase1DialoguePack>> = {
  gamer: {
    interactableId: 'gamer',
    beats: [
      {
        speakerId: 'gamer',
        mood: 'playful',
        text: {
          hinglish:
            'Arre ek second ruk ja bhai! Bas yeh last ranked match khatam hone de, 4 minute lagenge.',
          en: 'Hold on one second, bro! Let me finish this last ranked match, four minutes tops.'
        }
      },
      {
        speakerId: 'player',
        mood: 'irritated',
        text: {
          hinglish:
            'Tune 8 baje bhi yahi bola tha. Backend API abhi tak sirf localhost par nahi, tere dimaag mein chal rahi hai.',
          en: 'You said the exact same thing at 8 PM. The backend API is still running only in your imagination.'
        }
      },
      {
        speakerId: 'gamer',
        mood: 'happy',
        text: {
          hinglish:
            'Chill maar yaar, ek baar lock in karunga toh 20 minute mein database aur bugs dono nipta dunga. Promise.',
          en: 'Relax, once I lock in I will knock out the database and every bug in twenty minutes. Promise.'
        }
      }
    ]
  },
  loverboy: {
    interactableId: 'loverboy',
    beats: [
      {
        speakerId: 'loverboy',
        mood: 'thoughtful',
        text: {
          hinglish:
            'Haan haan, main bas 5 minute mein call karta hoon... arre sorry bro, urgent call aa gaya tha.',
          en: 'Yeah yeah, I will call you right back in five... uh, sorry bro, had to take an urgent call.'
        }
      },
      {
        speakerId: 'player',
        mood: 'neutral',
        text: {
          hinglish:
            'Kal subah presentation hai. Kam se kam PPT ka template toh khol ke dekh le.',
          en: 'Our presentation is tomorrow morning. Could you at least open the slide deck?'
        }
      },
      {
        speakerId: 'loverboy',
        mood: 'happy',
        text: {
          hinglish:
            'Tension mat le! Slides aur viva meri zimmedari hai. Sir ko aisa pitch dunga ki marks khud chal kar aayenge.',
          en: 'Do not stress! Slides and the viva are on me. I will pitch this so smoothly the professor will applaud.'
        }
      }
    ]
  },
  vibeManager: {
    interactableId: 'vibeManager',
    beats: [
      {
        speakerId: 'vibeManager',
        mood: 'happy',
        text: {
          hinglish:
            'Bhai itna serious face mat bana. Ek cutting chai maar ke aate hain, phir dimaag full speed chalega.',
          en: 'Bro, drop the stressed face. One quick cutting chai run and our brains will run at double speed.'
        }
      },
      {
        speakerId: 'player',
        mood: 'neutral',
        text: {
          hinglish:
            'Abhi chai nahi, pehle research notes chahiye. Tune architecture wala doc padha kya?',
          en: 'No chai yet, we need the research notes first. Did you read the requirements doc?'
        }
      },
      {
        speakerId: 'vibeManager',
        mood: 'thoughtful',
        text: {
          hinglish:
            'Haan maine rough points nikaal liye hain! Aur honestly, team ka morale zinda rakhna bhi ek full-time job hai.',
          en: 'I already pulled the key points! And honestly, keeping this team from crashing out is a full-time job too.'
        }
      }
    ]
  },
  laptop: {
    interactableId: 'laptop',
    beats: [
      {
        speakerId: 'player',
        mood: 'thoughtful',
        text: {
          hinglish:
            'Laptop par 27 Chrome tabs khule hain aur ek folder ka naam hai "FINAL_PPT_v3_pakka_final".',
          en: 'Twenty-seven Chrome tabs are open and a folder is literally named "FINAL_PPT_v3_actual_final".'
        }
      },
      {
        speakerId: 'player',
        mood: 'neutral',
        text: {
          hinglish:
            'Task assignment aur milestones Phase 2 mein unlock honge — abhi pehle teeno teammates ka haal-chaal le lete hain.',
          en: 'Task assignments and project milestones unlock in Phase 2 — for now, let us check in with all three teammates.'
        }
      }
    ]
  },
  door: {
    interactableId: 'door',
    beats: [
      {
        speakerId: 'player',
        mood: 'neutral',
        text: {
          hinglish:
            'Bahar corridor se mess, chai tapri aur terrace ka raasta jaata hai. Woh sab locations Phase 3 mein khulengi!',
          en: 'Outside the corridor are the mess, chai tapri, and terrace. Those locations open up in Phase 3!'
        }
      }
    ]
  },
  bed: {
    interactableId: 'bed',
    beats: [
      {
        speakerId: 'player',
        mood: 'playful',
        text: {
          hinglish:
            'Yeh bed bula raha hai, par agar abhi "bas 15 minute power nap" liya toh seedha subah 10 baje aankh khulegi.',
          en: 'This bed is calling my name, but one "quick 15-minute power nap" right now means waking up at 10 AM.'
        }
      }
    ]
  }
};
