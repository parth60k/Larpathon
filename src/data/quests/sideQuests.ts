import type { StatEffects } from '../events/randomEvents';
import type { Language, TaskId, TeammateId } from '../locales/types';

export type QuestId =
  | 'one_chai'
  | 'missing_pendrive'
  | 'urgent_poster'
  | 'setup_fix'
  | 'faculty_clarify'
  | 'maggi_emergency'
  | 'find_right_ppt';

export interface SideQuestDefinition {
  id: QuestId;
  giver: TeammateId;
  timeCost: number;
  expiryWindowMinutes: number; // expires if timeRemaining drops by this much while available
  title: Record<Language, string>;
  description: Record<Language, string>;
  rewardSummary: Record<Language, string>;
  outcomeText: Record<Language, string>;
  chatReaction: Record<Language, string>;
  effects: StatEffects;
  giverTrustDelta: number;
  taskBonus?: { taskId: TaskId; amount: number };
  isTrap?: boolean;
}

export const SIDE_QUESTS: SideQuestDefinition[] = [
  {
    id: 'one_chai',
    giver: 'gamer',
    timeCost: 25,
    expiryWindowMinutes: 240,
    title: {
      hinglish: 'Bro, Bas Ek Chai',
      en: 'Bro, Just One Chai'
    },
    description: {
      hinglish: 'Gamer bol raha hai 10 minute ke liye tapri chalte hain. (Spoiler: kabhi 10 minute nahi hote.)',
      en: 'Gamer swears it is a quick 10-minute tapri run. (Spoiler: it is never 10 minutes.)'
    },
    rewardSummary: {
      hinglish: '+Morale, +Gamer Trust, +Energy',
      en: '+Morale, +Gamer Trust, +Energy'
    },
    outcomeText: {
      hinglish:
        '10 minute ki chai 25 minute ke full gossip session mein badal gayi — par mood ekdum fresh ho gaya!',
      en: 'A "10-minute" chai turned into a 25-minute gossip session — time vanished, yet everyone feels refreshed!'
    },
    chatReaction: {
      hinglish: 'Best cutting chai of the semester bhai, ab full focus mode!',
      en: 'Best cutting chai of the semester bro, locking back in now!'
    },
    effects: { morale: 14, trust: 8, energy: 10 },
    giverTrustDelta: 10,
    isTrap: true
  },
  {
    id: 'missing_pendrive',
    giver: 'loverboy',
    timeCost: 35,
    expiryWindowMinutes: 260,
    title: {
      hinglish: 'Kho Gaya Pendrive!',
      en: 'Missing Pendrive'
    },
    description: {
      hinglish: 'Loverboy ka presentation pendrive hostel ke kisi kone mein kho gaya hai.',
      en: 'Loverboy misplaced the pendrive holding his backup presentation assets.'
    },
    rewardSummary: {
      hinglish: '+Loverboy Trust, +PPT Progress',
      en: '+Loverboy Trust, +Slides Progress'
    },
    outcomeText: {
      hinglish:
        'Pendrive bed ke neeche mila — usmein purani PPT thi, par 3 solid diagrams salvage ho gaye!',
      en: 'Found it under the bed — it had an older draft, though you salvaged three solid diagrams!'
    },
    chatReaction: {
      hinglish: 'Bach gaya bro! Woh pendrive nahi milta toh kal viva mein improvisation chalana padta.',
      en: 'Lifesaver bro! Without those diagrams I would have improvised half the viva.'
    },
    effects: { trust: 9, morale: 6, coordination: 5 },
    giverTrustDelta: 12,
    taskBonus: { taskId: 'presentation', amount: 12 }
  },
  {
    id: 'urgent_poster',
    giver: 'vibeManager',
    timeCost: 45,
    expiryWindowMinutes: 280,
    title: {
      hinglish: 'Urgent Poster Bana De',
      en: 'Make an Urgent Project Poster'
    },
    description: {
      hinglish: 'Vibe Manager ko demo table ke liye ek aesthetic project poster chahiye.',
      en: 'Vibe Manager wants an eye-catching project poster for tomorrow\'s demo table.'
    },
    rewardSummary: {
      hinglish: '+Morale, +Coordination, +PPT',
      en: '+Morale, +Coordination, +Slides'
    },
    outcomeText: {
      hinglish:
        'Vibe ne font 4 baar change karwaya toh 45 minute lag gaye, par poster ekdum cinema lag raha hai!',
      en: 'Vibe changed the font four times so it took 45 minutes, but the poster looks genuinely sharp!'
    },
    chatReaction: {
      hinglish: 'Bro yeh poster dekh kar sir impress ho jayenge, pakka!',
      en: 'Bro this poster alone is going to turn heads tomorrow!'
    },
    effects: { morale: 14, coordination: 10, trust: 6, energy: -6 },
    giverTrustDelta: 12,
    taskBonus: { taskId: 'presentation', amount: 14 }
  },
  {
    id: 'setup_fix',
    giver: 'gamer',
    timeCost: 40,
    expiryWindowMinutes: 260,
    title: {
      hinglish: 'Setup Fix Karna Hai',
      en: 'Fix Gamer\'s Dev Setup'
    },
    description: {
      hinglish: 'Gamer ka local database port conflict de raha hai aur dependencies toot gayi hain.',
      en: 'Gamer\'s local database port is clashing and his packages refuse to start.'
    },
    rewardSummary: {
      hinglish: '+Gamer Trust, +Backend, +Coord',
      en: '+Gamer Trust, +Backend, +Coord'
    },
    outcomeText: {
      hinglish:
        'Port 5432 clash fix ho gaya! Ab Gamer bina ruke backend push kar sakta hai.',
      en: 'Fixed the port conflict! Gamer can now push backend commits without crashing.'
    },
    chatReaction: {
      hinglish: 'Finally server chal pada! Respect hai Academic Weapon.',
      en: 'Server is finally green! Huge respect, Academic Weapon.'
    },
    effects: { coordination: 10, trust: 8, energy: -6 },
    giverTrustDelta: 14,
    taskBonus: { taskId: 'backend', amount: 14 }
  },
  {
    id: 'faculty_clarify',
    giver: 'vibeManager',
    timeCost: 20,
    expiryWindowMinutes: 240,
    title: {
      hinglish: 'Faculty Ko Message Kar',
      en: 'Clarify Rubric With Faculty'
    },
    description: {
      hinglish: 'Rubric mein ek confusing line hai — sir ko polite message bhej kar clear kar lo.',
      en: 'One line in the project rubric is super vague — draft a polite message to clarify it.'
    },
    rewardSummary: {
      hinglish: '+Coordination, +Research',
      en: '+Coordination, +Research'
    },
    outcomeText: {
      hinglish:
        'Sir ne 1-line "Yes, keep it concise" reply diya — poori team ki confusion khatam!',
      en: 'Professor replied with a crisp "Yes, keep it concise" — instant clarity for the whole group!'
    },
    chatReaction: {
      hinglish: 'Thank god pooch liya, warna hum 10 extra pages likh dete!',
      en: 'Glad we asked, we were about to write ten unnecessary pages!'
    },
    effects: { coordination: 12, focus: 6, morale: 4 },
    giverTrustDelta: 6,
    taskBonus: { taskId: 'research', amount: 12 }
  },
  {
    id: 'maggi_emergency',
    giver: 'vibeManager',
    timeCost: 30,
    expiryWindowMinutes: 240,
    title: {
      hinglish: 'Midnight Maggi Emergency',
      en: 'Midnight Maggi Emergency'
    },
    description: {
      hinglish: 'Poora room bhookha hai aur kettle garam hai — sabke liye ek jumbo batch banao.',
      en: 'Everyone is starving and the electric kettle is ready — cook a jumbo midnight batch.'
    },
    rewardSummary: {
      hinglish: '+Hunger, +Morale, +Energy',
      en: '+Hunger, +Morale, +Energy'
    },
    outcomeText: {
      hinglish:
        'Masala thoda spicy ho gaya par chaaron ne milkar saaf kar diya — instant hostel boost!',
      en: 'Slightly over-spiced, zero leftovers — classic hostel morale and hunger boost!'
    },
    chatReaction: {
      hinglish: '5-star chef behavior bro, ab raat bhar jaag sakte hain!',
      en: 'Five-star hostel chef behavior, we can pull an all-nighter now!'
    },
    effects: { hunger: 34, morale: 14, energy: 10, trust: 6 },
    giverTrustDelta: 8
  },
  {
    id: 'find_right_ppt',
    giver: 'loverboy',
    timeCost: 25,
    expiryWindowMinutes: 220,
    title: {
      hinglish: 'Asli PPT Dhoondho',
      en: 'Find the Right PPT'
    },
    description: {
      hinglish: '6 alag WhatsApp aur Drive copies mein se latest slides ek jagah merge karo.',
      en: 'Sort through six WhatsApp and Drive copies to locate and merge the latest slides.'
    },
    rewardSummary: {
      hinglish: '+PPT Progress, +Coordination',
      en: '+Slides Progress, +Coordination'
    },
    outcomeText: {
      hinglish:
        'Sab duplicates delete kiye aur ek clean deck lock kar diya — aage ka kaam smooth hoga!',
      en: 'Cleared every duplicate and locked one master deck — smooth sailing from here!'
    },
    chatReaction: {
      hinglish: 'Ab sirf ek hi FINAL_DECK.pptx hai, koi confusion nahi.',
      en: 'Finally down to one clean FINAL_DECK.pptx, zero confusion.'
    },
    effects: { coordination: 10, trust: 5 },
    giverTrustDelta: 8,
    taskBonus: { taskId: 'presentation', amount: 14 }
  }
];
