import type { Language, TaskId } from '../locales/types';
import type { LocationId } from '../../game/systems/GameState';

export interface StatEffects {
  hunger?: number;
  energy?: number;
  focus?: number;
  stimulation?: number;
  morale?: number;
  trust?: number;
  coordination?: number;
  timeCost?: number;
  taskDelta?: { taskId: TaskId; amount: number };
}

export interface RandomEventChoice {
  id: string;
  label: Record<Language, string>;
  outcomeText: Record<Language, string>;
  effects: StatEffects;
  callbackFlag?: string;
}

export interface RandomEventDefinition {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  locations?: LocationId[];
  minProgress?: number;
  maxTimeRemaining?: number;
  choices: RandomEventChoice[];
}

export const RANDOM_EVENTS: RandomEventDefinition[] = [
  {
    id: 'wifi_drop',
    title: {
      hinglish: 'Hostel Wi-Fi Phir Se Gayab!',
      en: 'Hostel Wi-Fi Dropped Mid-Push!'
    },
    description: {
      hinglish:
        'Jaise hi code push karne wale the, hostel router ne haath khade kar diye. Sabke phones par "No Internet" chamak raha hai.',
      en: 'Right as you hit git push, the hostel router gave up on life. Everyone is staring at "No Internet".'
    },
    choices: [
      {
        id: 'hotspot',
        label: { hinglish: 'Apna mobile hotspot on karo', en: 'Share your mobile hotspot' },
        outcomeText: {
          hinglish: 'Data pack gaya, par push ho gaya! Team impressed hai.',
          en: 'Your mobile data took a hit, but the push went through and the squad appreciates it.'
        },
        effects: { timeCost: 10, trust: 7, coordination: 6, energy: -4 },
        callbackFlag: 'saved_wifi_with_hotspot'
      },
      {
        id: 'restart_router',
        label: { hinglish: 'Corridor mein router restart karo', en: 'Go reboot the corridor router' },
        outcomeText: {
          hinglish: '20 minute lage aur doosre room wale chilla pade, par Wi-Fi wapas aa gaya.',
          en: 'Took twenty minutes and the neighbors yelled, but Wi-Fi is back online.'
        },
        effects: { timeCost: 20, morale: 4, focus: -5 }
      }
    ]
  },
  {
    id: 'final_ppt_chaos',
    title: {
      hinglish: 'Asli Final PPT Kaunsi Hai?!',
      en: 'Which File Is the Actual Final PPT?!'
    },
    description: {
      hinglish:
        'Drive folder mein 4 files hain: FINAL.pptx, FINAL_v2.pptx, FINAL_PAKKA.pptx, aur DO_NOT_TOUCH_FINAL.pptx.',
      en: 'The shared folder has four decks: FINAL.pptx, FINAL_v2.pptx, FINAL_ACTUAL.pptx, and DO_NOT_TOUCH.pptx.'
    },
    choices: [
      {
        id: 'organize_folder',
        label: { hinglish: 'Sabko bithakar ek clean file banao', en: 'Merge into one clean master deck' },
        outcomeText: {
          hinglish: 'Thoda time laga, par ab sab ek hi deck par kaam kar rahe hain.',
          en: 'Cost some time, but now everyone is finally editing the same deck.'
        },
        effects: { timeCost: 15, coordination: 10, taskDelta: { taskId: 'presentation', amount: 12 } },
        callbackFlag: 'cleaned_ppt_chaos'
      },
      {
        id: 'wing_it',
        label: { hinglish: 'Loverboy par chhod do', en: 'Let Loverboy sort it out' },
        outcomeText: {
          hinglish: 'Loverboy bola "bro trust me", par coordination thoda hil gaya.',
          en: 'Loverboy said "bro trust me", which saved time but hurt coordination.'
        },
        effects: { timeCost: 5, trust: 4, coordination: -8 }
      }
    ]
  },
  {
    id: 'thought_you_did_backend',
    title: {
      hinglish: '"Bhai Mujhe Laga Backend Tu Kar Raha Hai!"',
      en: '"Wait, I Thought YOU Were Doing Backend!"'
    },
    description: {
      hinglish:
        'Achanak room mein sannata chha gaya jab pata chala ki API auth par kisi ne haath nahi lagaya. Bro, humare group mein toh coalition alliance se zyada internal conflicts hain — aur Rahul Gandhi se zyada baar humne yeh project restart kiya hai!',
      en: 'Sudden silence hits when everyone realizes nobody touched auth. Honestly, our squad has more internal drama than a coalition alliance — and we have relaunched this repo more times than Rahul Gandhi has relaunched a campaign!'
    },
    choices: [
      {
        id: 'split_calmly',
        label: { hinglish: 'Shanti se kaam divide karo', en: 'Calmly split the endpoints' },
        outcomeText: {
          hinglish: 'Gamer ne database uthaya, tumne routes likhe. Crisis averted!',
          en: 'Gamer took the schema and you took the routes. Crisis calmly averted.'
        },
        effects: { timeCost: 15, coordination: 8, trust: 5, taskDelta: { taskId: 'backend', amount: 10 } },
        callbackFlag: 'calm_backend_split'
      },
      {
        id: 'roast_squad',
        label: { hinglish: 'Sabko 2 minute ka lecture sunao', en: 'Deliver a 2-minute rant' },
        outcomeText: {
          hinglish: 'Sab thoda dare aur kaam par lage, par morale gir gaya.',
          en: 'Everyone scrambled back to work, though the room vibe dropped.'
        },
        effects: { timeCost: 10, morale: -10, trust: -6, focus: 6, taskDelta: { taskId: 'backend', amount: 8 } }
      }
    ]
  },
  {
    id: 'laptop_update',
    title: {
      hinglish: 'Windows Update @ 14% Battery!',
      en: 'Forced Laptop Update at the Worst Time!'
    },
    description: {
      hinglish:
        'Screen par "Working on updates 12% — Don\'t turn off your PC" aa gaya hai. Submission ki ghadi tik-tik kar rahi hai.',
      en: '"Working on updates 12% — Do not turn off your PC" just hijacked the main laptop.'
    },
    choices: [
      {
        id: 'use_gamer_laptop',
        label: { hinglish: 'Gamer ka gaming laptop udhaar lo', en: 'Borrow Gamer\'s gaming laptop' },
        outcomeText: {
          hinglish: 'RGB keyboard par code likhna ajeeb tha par kaam ruka nahi!',
          en: 'Coding on a rainbow RGB keyboard felt wild, but zero progress was lost.'
        },
        effects: { timeCost: 10, trust: 6, focus: 4 },
        callbackFlag: 'coded_on_rgb_laptop'
      },
      {
        id: 'wait_and_breathe',
        label: { hinglish: 'Wait karo aur 15 min aankh band karo', en: 'Wait it out and rest your eyes' },
        outcomeText: {
          hinglish: 'Update khatam hone tak thoda energy wapas aa gaya.',
          en: 'By the time it rebooted, you actually felt a bit more awake.'
        },
        effects: { timeCost: 20, energy: 12, morale: 4 }
      }
    ]
  },
  {
    id: 'gamer_one_last_match',
    title: {
      hinglish: 'Gamer: "Bas Ek Last Match, Kasam Se!"',
      en: 'Gamer: "Just One Last Ranked Match, I Swear!"'
    },
    description: {
      hinglish:
        'Gamer ke headphones se full gunshots aa rahe hain. Woh bol raha hai rank-up game hai, 10 minute de do.',
      en: 'Full match audio is blasting from Gamer\'s headphones. He insists it is his rank-up game.'
    },
    choices: [
      {
        id: 'bet_on_match',
        label: { hinglish: 'Challenge do: jeeta toh 2x speed code!', en: 'Make a bet: win and lock in double-speed' },
        outcomeText: {
          hinglish: 'Clutch jeet gaya! Ab full hyper-focus mode mein backend tod raha hai.',
          en: 'He clutched the match and immediately locked in on the backend.'
        },
        effects: { timeCost: 15, morale: 8, trust: 6, taskDelta: { taskId: 'backend', amount: 14 } },
        callbackFlag: 'gamer_clutched_match'
      },
      {
        id: 'pull_plug',
        label: { hinglish: 'Seedha game band karwao', en: 'Tell him to quit the match now' },
        outcomeText: {
          hinglish: 'Woh thoda chidh gaya par laptop khol kar baith gaya.',
          en: 'He grumbled about his rank, but opened the IDE immediately.'
        },
        effects: { timeCost: 5, morale: -7, trust: -5, coordination: 5 }
      }
    ]
  },
  {
    id: 'loverboy_call',
    title: {
      hinglish: 'Loverboy: "Sorry Bro, Urgent Call Aa Gaya Tha"',
      en: 'Loverboy: "Sorry Bro, Had to Take an Urgent Call"'
    },
    description: {
      hinglish:
        'Loverboy 20 minute se window ke paas dheere-dheere smile karke baat kar raha hai jabki slides abhi adhoori hain.',
      en: 'Loverboy has been whispering and smiling by the window for twenty minutes while slides sit half-done.'
    },
    choices: [
      {
        id: 'tease_lightly',
        label: { hinglish: 'Halka sa chhedo aur PPT par bulao', en: 'Tease lightly and pull him back to slides' },
        outcomeText: {
          hinglish: 'Has ke phone rakha aur mast title slides bana di!',
          en: 'He laughed, hung up, and knocked out a slick set of slides.'
        },
        effects: { timeCost: 10, morale: 6, trust: 5, taskDelta: { taskId: 'presentation', amount: 12 } },
        callbackFlag: 'teased_loverboy_call'
      },
      {
        id: 'strict_reminder',
        label: { hinglish: 'Strict reminder do kal 9 AM viva hai', en: 'Give a stern reminder about 9 AM viva' },
        outcomeText: {
          hinglish: 'Thoda defensive ho gaya par jaldi se kaam par lag gaya.',
          en: 'He got a little defensive, though he did get back to work.'
        },
        effects: { timeCost: 5, trust: -6, coordination: 4, taskDelta: { taskId: 'presentation', amount: 8 } }
      }
    ]
  },
  {
    id: 'vibe_philosophy',
    title: {
      hinglish: 'Vibe Manager Full Philosophical Mode Mein',
      en: 'Vibe Manager Enters 2 AM Philosophy Mode'
    },
    description: {
      hinglish:
        'Vibe Manager ne speaker par lo-fi chala diya aur pooch raha hai: "Bhai, kya hum degree ke liye jee rahe hain ya yaadon ke liye?"',
      en: 'Vibe Manager put lo-fi on the speaker and asked: "Bro, are we living for grades or for memories?"'
    },
    choices: [
      {
        id: 'join_briefly',
        label: { hinglish: '10 min vibe karo, sabko zaroorat hai', en: 'Vibe for 10 mins — everyone needs it' },
        outcomeText: {
          hinglish: 'Poora room has pada. Stress kam hua aur team phir se fresh ho gayi!',
          en: 'The whole room cracked up. Stress melted and team morale jumped.'
        },
        effects: { timeCost: 15, morale: 14, trust: 8, energy: 6 },
        callbackFlag: 'midnight_philosophy'
      },
      {
        id: 'redirect_to_research',
        label: { hinglish: '"Degree bachegi toh yaadein banengi!"', en: '"We need the degree first, bro!"' },
        outcomeText: {
          hinglish: 'Vibe Manager ne "fair point" bola aur research notes polish kar diye.',
          en: 'He nodded "fair point" and immediately tightened up the research notes.'
        },
        effects: { timeCost: 10, focus: 5, taskDelta: { taskId: 'research', amount: 12 } }
      }
    ]
  },
  {
    id: 'wrong_folder_overwrite',
    title: {
      hinglish: 'Arre! Galat Folder Overwrite Ho Gaya!',
      en: 'Oops! Someone Overwrote the Wrong Folder!'
    },
    description: {
      hinglish:
        'Kisi ne zip extract karte waqt purane CSS aur config files ke upar naya folder paste kar diya!',
      en: 'Someone extracted a zip straight over the working frontend folder!'
    },
    choices: [
      {
        id: 'git_reflog',
        label: { hinglish: 'Git reflog se recover karo', en: 'Recover it cleanly with git reflog' },
        outcomeText: {
          hinglish: 'Academic Weapon aura +1000! Sab bach gaya.',
          en: 'Academic Weapon aura +1000. Every single file recovered cleanly.'
        },
        effects: { timeCost: 15, focus: -6, trust: 9, coordination: 8 },
        callbackFlag: 'git_reflog_hero'
      },
      {
        id: 'rebuild_fast',
        label: { hinglish: 'Jaldi se wapas likho', en: 'Rewrite the lost pieces quickly' },
        outcomeText: {
          hinglish: 'Kaam ho gaya par thakaan badh gayi.',
          en: 'Rebuilt it in time, though it drained your energy.'
        },
        effects: { timeCost: 20, energy: -10, focus: -4 }
      }
    ]
  },
  {
    id: 'prof_rubric_update',
    title: {
      hinglish: 'WhatsApp Group Par Sir Ka Naya Message!',
      en: 'Professor Posted a Last-Minute Rubric Update!'
    },
    description: {
      hinglish:
        'Class group par notice aaya hai: "Architecture diagram aur live demo dono compulsory hain kal subah."',
      en: 'Official group alert: "Both an architecture diagram and a live demo are mandatory tomorrow morning."'
    },
    choices: [
      {
        id: 'add_diagram',
        label: { hinglish: 'Abhi ek crisp diagram add karo', en: 'Draft a clean diagram right now' },
        outcomeText: {
          hinglish: 'Vibe Manager aur Loverboy ne milkar solid diagram daal diya!',
          en: 'Vibe Manager and Loverboy teamed up and dropped in a crisp diagram.'
        },
        effects: { timeCost: 15, coordination: 6, taskDelta: { taskId: 'presentation', amount: 10 } }
      },
      {
        id: 'prioritize_demo',
        label: { hinglish: 'Live demo rock-solid rakho', en: 'Focus on making the live demo bulletproof' },
        outcomeText: {
          hinglish: 'Codeflow smooth ho gaya — demo mein crash nahi hoga.',
          en: 'The demo flow is way tighter now and ready for questions.'
        },
        effects: { timeCost: 15, focus: 5, taskDelta: { taskId: 'frontend', amount: 10 } }
      }
    ]
  },
  {
    id: 'clutch_bug_fix',
    title: {
      hinglish: 'Gamer Ne 5 Minute Mein Nasty Bug Tod Diya!',
      en: 'Gamer Just Squashed a Brutal Bug in 5 Minutes!'
    },
    description: {
      hinglish:
        'Jo bug 1 ghante se atak raha tha, Gamer ne ek nazar daali aur bina panic ke fix kar diya!',
      en: 'That weird bug blocking everything for an hour? Gamer glanced at it once and fixed it cold.'
    },
    choices: [
      {
        id: 'hype_gamer',
        label: { hinglish: 'Full respect aur high-five do!', en: 'Hype him up — pure clutch!' },
        outcomeText: {
          hinglish: 'Gamer khush ho gaya! Poori team ka morale boost ho gaya.',
          en: 'Gamer is beaming and the whole room got a huge morale lift.'
        },
        effects: { timeCost: 5, morale: 12, trust: 8, taskDelta: { taskId: 'backend', amount: 14 } },
        callbackFlag: 'gamer_clutch_fix'
      },
      {
        id: 'keep_pushing',
        label: { hinglish: 'Nice! Ab agle milestone par chalo', en: 'Awesome — straight to the next milestone' },
        outcomeText: {
          hinglish: 'Momentum solid bana raha aur focus sharp raha.',
          en: 'Kept the momentum rolling with sharp focus.'
        },
        effects: { timeCost: 5, focus: 6, coordination: 6, taskDelta: { taskId: 'backend', amount: 10 } }
      }
    ]
  },
  {
    id: 'power_cut',
    title: {
      hinglish: 'Hostel Wing Mein 10 Minute Ka Power Cut!',
      en: 'Quick Hostel Power Cut — Charger Scramble!'
    },
    description: {
      hinglish:
        'Tube light aur fan band! Sab phone ki flashlight on karke laptop battery check kar rahe hain.',
      en: 'Lights and fan just died! Everyone turns on phone flashlights and checks laptop battery levels.'
    },
    choices: [
      {
        id: 'power_save_plan',
        label: { hinglish: 'Battery saver on karke offline plan banao', en: 'Switch to battery saver and sync plan' },
        outcomeText: {
          hinglish: 'Light aate hi sabko exact pata tha kya karna hai!',
          en: 'The second power returned, everyone knew their exact next move.'
        },
        effects: { timeCost: 10, coordination: 10, energy: -4 }
      },
      {
        id: 'share_snacks_dark',
        label: { hinglish: 'Andhere mein snacks baanto aur haso', en: 'Pass snacks around in the dark' },
        outcomeText: {
          hinglish: 'Classic hostel moment! Bhookh aur stress dono kam hue.',
          en: 'Peak hostel memory! Hunger and stress both dropped.'
        },
        effects: { timeCost: 10, hunger: 12, morale: 10 }
      }
    ]
  },
  {
    id: 'ai_question',
    title: {
      hinglish: '"Bro, Project Mein AI Use Kiya Kya?"',
      en: '"Bro, Wait — Did We Use AI in This Project?"'
    },
    description: {
      hinglish:
        'Loverboy pooch raha hai ki kal viva mein sir ne architecture aur code ke baare mein deep sawaal pooche toh kya bolenge.',
      en: 'Loverboy asks what everyone will say tomorrow if the professor grills the team on how the code works.'
    },
    choices: [
      {
        id: 'quick_walkthrough',
        label: { hinglish: 'Sabko 15 min code walkthrough do', en: 'Run a 15-min team code walkthrough' },
        outcomeText: {
          hinglish: 'Ab charon ko project samajh aa gaya hai — viva safe hai!',
          en: 'All four teammates actually understand the codebase now. Viva ready!'
        },
        effects: { timeCost: 15, coordination: 12, trust: 7, taskDelta: { taskId: 'presentation', amount: 8 } },
        callbackFlag: 'did_code_walkthrough'
      },
      {
        id: 'focus_on_building',
        label: { hinglish: '"Pehle chalne wala build toh bana lein!"', en: '"Let us finish a working build first!"' },
        outcomeText: {
          hinglish: 'Seedha execution par focus raha.',
          en: 'Stayed locked on shipping the build first.'
        },
        effects: { timeCost: 5, focus: 6, taskDelta: { taskId: 'frontend', amount: 8 } }
      }
    ]
  },
  {
    id: 'mess_paneer_miracle',
    locations: ['mess'],
    title: {
      hinglish: 'Mess Mein Aaj Sach Much Paneer Nikla!',
      en: 'Miracle in the Mess: Actual Paneer Cubes!'
    },
    description: {
      hinglish:
        'Counter par poora hostel line laga kar khada hai — aaj curry mein sirf gravy nahi, asli paneer dikh raha hai!',
      en: 'Half the hostel is cheering at the counter — tonight\'s curry actually has real paneer cubes!'
    },
    choices: [
      {
        id: 'grab_extra',
        label: { hinglish: 'Teammates ke liye bhi extra serving lo', en: 'Grab extra servings for the squad' },
        outcomeText: {
          hinglish: 'Hero entry! Sabka pet aur dil dono khush ho gaye.',
          en: 'Absolute hero move! Full stomachs and sky-high morale.'
        },
        effects: { timeCost: 10, hunger: 16, morale: 12, trust: 8 },
        callbackFlag: 'mess_paneer_found'
      },
      {
        id: 'eat_fast',
        label: { hinglish: 'Jaldi khao aur room wapas chalo', en: 'Eat fast and save time' },
        outcomeText: {
          hinglish: 'Time bacha liya aur energy bhi mil gayi.',
          en: 'Saved precious minutes and got a quick energy boost.'
        },
        effects: { timeCost: 5, hunger: 10, focus: 5 }
      }
    ]
  },
  {
    id: 'chai_senior_advice',
    locations: ['chai'],
    title: {
      hinglish: 'Final-Year Senior Ka Free Gyaan Session',
      en: 'A Final-Year Senior Drops Unsolicited Advice'
    },
    description: {
      hinglish:
        'Tapri par ek senior chai peete hue bol raha hai: "Bhai demo mein dark mode aur ek graph daal do, full marks pakke!"',
      en: 'A final-year senior sips chai and says: "Bro, just add one clean chart to your slides — instant A grade!"'
    },
    choices: [
      {
        id: 'take_tip',
        label: { hinglish: 'Smart tip note kar lo', en: 'Jot down the demo tip' },
        outcomeText: {
          hinglish: 'Sach mein kaam ka tip tha! Presentation aur solid ho gayi.',
          en: 'Actually great advice! The presentation looks sharper already.'
        },
        effects: { timeCost: 10, coordination: 6, taskDelta: { taskId: 'presentation', amount: 10 } }
      },
      {
        id: 'laugh_and_sip',
        label: { hinglish: 'Has ke chai enjoy karo', en: 'Laugh along and enjoy your chai' },
        outcomeText: {
          hinglish: 'Senior ne sabki chai par jokes maare — mood mast ho gaya.',
          en: 'The senior traded hilarious campus stories — great vibe boost.'
        },
        effects: { timeCost: 10, morale: 10, energy: 6 }
      }
    ]
  },
  {
    id: 'terrace_breeze_clarity',
    locations: ['terrace'],
    title: {
      hinglish: 'Sunset Hawa Mein Achanak Idea Click Hua!',
      en: 'Sunset Breeze Sparks a Clean Breakthrough!'
    },
    description: {
      hinglish:
        'Terrace par thandi hawa lagte hi woh tricky integration flow bilkul simple dikhne laga.',
      en: 'Stepping away from the screen worked — the tricky project flow suddenly makes total sense.'
    },
    choices: [
      {
        id: 'note_on_phone',
        label: { hinglish: 'Phone notes mein architecture likh lo', en: 'Jot the solution into your phone notes' },
        outcomeText: {
          hinglish: 'Room wapas jaate hi seedha implement hoga!',
          en: 'Clean plan locked in for the second you get back to Room 204!'
        },
        effects: { timeCost: 5, focus: 12, coordination: 10, taskDelta: { taskId: 'research', amount: 10 } }
      },
      {
        id: 'just_relax',
        label: { hinglish: 'Abhi code mat socho, bas sunset dekho', en: 'Do not think about code — just breathe' },
        outcomeText: {
          hinglish: 'Dimag ekdum fresh ho gaya — burnout gayab!',
          en: 'Burnout melted right away — feeling recharged.'
        },
        effects: { timeCost: 5, energy: 14, morale: 10 }
      }
    ]
  }
];
