# Technical Architecture

## 1. Stack

- Vite
- TypeScript
- Phaser 3 for 2D scenes, input, camera, collisions and sprite animation
- HTML/CSS DOM overlays for title screen, language selector, dialogue, HUD, menus and grade sheet
- Small serverless API endpoint for Gemini calls
- Local JSON/TypeScript data for authored dialogue, events, characters and localisation
- localStorage for language preference and optional run settings

Use the simplest deployment target compatible with the chosen serverless endpoint. Keep the game frontend deployable as static assets.

## 2. Architecture principles

1. Game state is deterministic and owned by TypeScript.
2. Rendering, content, AI and rules are separate modules.
3. AI is optional; the game must remain playable without it.
4. All user-facing static strings go through localisation.
5. Scenes should be small and reusable.
6. No premature backend/database requirement for the MVP.
7. Keep asset loading resilient with placeholders/fallbacks during development.

## 3. Suggested structure

```text
group-project-exe/
├── public/
│   └── assets/
│       ├── backgrounds/
│       ├── characters/
│       ├── props/
│       ├── ui/
│       ├── effects/
│       └── audio/
├── src/
│   ├── main.ts
│   ├── game/
│   │   ├── config.ts
│   │   ├── scenes/
│   │   │   ├── BootScene.ts
│   │   │   ├── PreloadScene.ts
│   │   │   ├── TitleScene.ts
│   │   │   ├── HostelScene.ts
│   │   │   ├── MessScene.ts
│   │   │   ├── ChaiScene.ts
│   │   │   ├── TerraceScene.ts
│   │   │   └── EndingScene.ts
│   │   ├── entities/
│   │   │   ├── Player.ts
│   │   │   └── Teammate.ts
│   │   ├── systems/
│   │   │   ├── GameState.ts
│   │   │   ├── TimeSystem.ts
│   │   │   ├── TaskSystem.ts
│   │   │   ├── StatSystem.ts
│   │   │   ├── EventSystem.ts
│   │   │   └── EndingSystem.ts
│   │   └── interactions/
│   │       └── InteractionManager.ts
│   ├── ui/
│   │   ├── HUD.ts
│   │   ├── DialoguePanel.ts
│   │   ├── LanguageSelector.ts
│   │   └── GradeSheet.ts
│   ├── data/
│   │   ├── locales/
│   │   │   ├── en.ts
│   │   │   └── hinglish.ts
│   │   ├── characters.ts
│   │   ├── tasks.ts
│   │   ├── dialogue/
│   │   └── events/
│   ├── ai/
│   │   ├── aiClient.ts
│   │   ├── schemas.ts
│   │   └── fallback.ts
│   ├── utils/
│   └── styles/
├── server/
│   └── api/
│       └── dialogue.ts
├── docs/
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## 4. Scene flow

`Boot → Preload → Title/Language Selection → Hostel`

From Hostel, player can transition to:
- Mess → short eat sequence → Hostel
- Chai tapri → conversation → Hostel
- Terrace → relax/conversation → Hostel

When submit condition or deadline is reached:
`Hostel → Ending cinematic → Grade sheet → Results/Replay`

Language selection is before starting a run. The title/settings UI can reopen it later.

## 5. State model

Use one central typed `GameState`, with actions routed through systems.

Suggested shape:

```ts
type Language = "hinglish" | "en";

interface GameState {
  language: Language;
  currentLocation: "hostel" | "mess" | "chai" | "terrace" | "ending";
  timeRemaining: number;
  player: {
    hunger: number;
    energy: number;
    focus: number;
    stimulation: number;
  };
  team: {
    morale: number;
    trust: number;
    coordination: number;
  };
  teammates: Record<string, {
    energy: number;
    availability: "available" | "busy" | "resting";
    mood: "happy" | "neutral" | "irritated" | "burnt_out";
  }>;
  tasks: Record<string, {
    progress: number;
    status: "locked" | "available" | "in_progress" | "complete";
    assignedTo: string[];
  }>;
  history: string[];
  ending?: string;
}
```

Clamp meters to 0–100. All effects should be applied by named actions in the rules layer, not by UI or AI responses.

## 6. Game systems

- `TimeSystem`: advances time and checks deadline.
- `StatSystem`: applies player/team meter effects and clamps values.
- `TaskSystem`: validates dependencies, assignment and progress.
- `EventSystem`: selects eligible authored events and prevents repetition.
- `InteractionManager`: detects nearby interactables and triggers UI prompts.
- `EndingSystem`: calculates grade/outcome from deterministic values.

## 7. AI request boundary

Frontend sends a small, validated context to the server endpoint. Server adds its own prompt and calls the model. Never expose the provider API key in frontend code.

AI output is validated against a strict schema. Treat all generated strings as untrusted content. Render as text, never as HTML. If validation fails, times out or returns an error, use local fallback content.

AI may return only:
- `speakerId`
- `line`
- `mood`
- `choiceLabels` (optional, if the game has pre-authored choice effects)

AI must not return:
- stat deltas
- task progress
- time changes
- event IDs that do not exist in the approved pool
- grades/endings
- executable code or markup

Preferred safer approach: game sends an approved event/conversation ID and asks AI to produce a language-matched line variation. Choice IDs and effects remain local and fixed.

## 8. Performance and implementation constraints

- Use small compressed image assets and sensible texture dimensions.
- Avoid huge background images when smaller scene art will work.
- Keep all core interactions keyboard accessible where possible.
- Do not load AI before the player requests a conversation.
- Use short request timeouts and graceful fallback.
- Avoid persistent user accounts, analytics or unnecessary data collection in MVP.
