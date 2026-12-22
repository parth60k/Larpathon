# GROUP PROJECT.exe

### Four teammates. One deadline. Zero coordination.

A chaotic, story-driven 2D browser game about surviving the most unpredictable part of college life: the group project.

You have an assignment to finish, three teammates to manage, a deadline approaching, and absolutely no guarantee that anyone knows what they're doing.

**Can you get the project submitted before everything falls apart?**

---

## Play the Game

**Live Demo:** [Play GROUP PROJECT.exe](https://group-project-six-beta.vercel.app/)

**Repository:** [parth60k/Larpathon](https://github.com/parth60k/Larpathon)

> Replace `YOUR_DEPLOYED_VERCEL_URL` with your actual deployed Vercel URL before publishing.

---

## About the Game

GROUP PROJECT.exe puts you in the shoes of the Academic Weapon, coordinating a college assignment alongside three teammates with very different personalities.

What starts as a manageable assignment quickly turns into a mess of unfinished tasks, disappearing teammates, unexpected distractions, chai breaks, last-minute faculty instructions, and deadline panic.

Explore the campus, interact with your squad, manage your resources, and make decisions that affect how the project unfolds.

The objective is simple: **finish the assignment and survive the deadline.**

The execution? Not so simple.

## The World

Explore four familiar college locations, each with its own atmosphere and interactions.

| Location | What's waiting for you |
|---|---|
| Room 204 | Your hostel room and the main project workspace |
| College Mess | Food, breaks, and conversations |
| Chai Tapri | Chai, gossip, and questionable life advice |
| Terrace | A quiet place to relax and talk with your teammates |

## Gameplay Features

### Project Management
- Five project milestones: Research, Backend, Frontend, Presentation, and Integration.
- Assign tasks to teammates or take over the work yourself.
- Milestone dependencies and progress tracking.
- Autonomous teammate contributions.

### Team Dynamics
- Three unique teammates with different strengths and personalities.
- Contextual conversations and dialogue choices.
- Character reactions and changing emotions.
- Team morale, trust, and coordination.

### Survival & Time Management
- A ticking project deadline.
- Hunger, energy, and focus management.
- Food, chai, rest, and other activities.
- Every decision has an opportunity cost.

### Campus Exploration
- Four explorable locations.
- Location-specific interactions and conversations.
- Smooth movement and illustrated environments.
- Activities that affect gameplay resources and time.

### Unexpected Chaos
- Random events and unexpected interruptions.
- Optional side quests and distractions.
- Last-minute project complications.
- Multiple possible endings based on your decisions.

### Immersive Experience
- Hand-drawn-inspired 2D visual direction.
- Animated activities and character reactions.
- Location-specific music and ambient sounds.
- Cinematic transitions and ending sequences.
- Hinglish and English language support.
- Save and continue functionality.

---

## Meet the Squad

| Character | Personality |
|---|---|
| Academic Weapon | The one trying to keep everything together. |
| Gamer | Has priorities. Unfortunately, the project isn't always one of them. |
| Loverboy | Always available on chat. Not necessarily for project discussions. |
| Vibe Manager | Keeps the squad alive, occasionally at the expense of productivity. |

Every teammate has strengths and weaknesses that influence how the group works.

---

## Controls

| Action | Controls |
|---|---|
| Move | WASD / Arrow Keys |
| Interact | E / Space |
| Settings | Esc |
| Phone | P (if enabled in the current build) |

---

## Multiple Endings

Your decisions influence the final outcome.

Will your team deliver an impressive submission, barely scrape through, turn against each other, or abandon the chaos for one final chai session?

There are multiple possible endings, shaped by project progress and team dynamics.

---

## Built With

- [Phaser 3](https://phaser.io/) — 2D game engine.
- [TypeScript](https://www.typescriptlang.org/) — Game logic and systems.
- [Vite](https://vite.dev/) — Development server and build tooling.
- HTML5 & CSS3 — Interface and overlays.
- Web Audio API — Music, ambience, and sound effects.
- Local Storage — Save data and settings.

---

## Getting Started

Want to run the game locally?

### Prerequisites

- Node.js (LTS recommended).
- npm.
- Git.

### Installation

Clone the repository:

```bash
git clone https://github.com/parth60k/Larpathon.git
```

Navigate into the project:

```bash
cd Larpathon
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

### Production Build

To create a production build:

```bash
npm run build
```

The generated production files will be available in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

---

## Project Structure

```text
Larpathon/
├── public/             # Static assets
├── src/
│   ├── scenes/         # Game scenes and locations
│   ├── systems/        # Gameplay systems
│   ├── entities/       # Player and teammate entities
│   ├── ui/             # HUD, dialogue and interfaces
│   ├── data/           # Dialogue and game content
│   ├── audio/          # Audio management
│   └── main.ts         # Application entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

> Directory names are indicative. Adjust this section to match the final repository structure.

---

## Design Philosophy

We wanted to build something that felt familiar rather than inventing another abstract game world.

The humour comes from situations students recognise: the teammate who keeps saying "almost done", the last-minute PPT changes, the unnecessary chai breaks, and the collective panic when the deadline gets closer.

Underneath the humour is a small management game about limited time, shared responsibility, teamwork, and consequences.

**The real final boss was never the assignment. It was coordination.**

---

## Created For

**LARPATHON 2026**

Built as a browser-based game inspired by everyday college life and the chaos of collaborative assignments.

---

## Credits

Created by **Parth Mane**.

- GitHub: [@parth60k](https://github.com/parth60k)

---

*Four teammates. One deadline. Zero coordination.*

**Good luck. You're going to need it.**
