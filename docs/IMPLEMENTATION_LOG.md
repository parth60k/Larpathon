# Implementation Log

## 2026-12-22 — Phase 0 (Foundation) & Phase 1 (Visual Prototype)

### Summary
Initialized the Git repository connected to `https://github.com/parth60k/Larpathon.git`, scaffolded the Vite + TypeScript + Phaser 3 project foundation, and implemented the complete Phase 1 visual prototype for **GROUP PROJECT.exe**.

### Files Created / Updated
- **Project & Config**:
  - `package.json` (`dev`, `build`, `preview`, `typecheck`, `lint` scripts; Phaser 3, Vite, TypeScript, ESLint)
  - `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `index.html`, `.gitignore`, `.env.example`
- **Localization & Data**:
  - `src/data/locales/types.ts`, `src/data/locales/hinglish.ts`, `src/data/locales/en.ts`, `src/data/locales/index.ts`
  - `src/data/characters.ts`
  - `src/data/dialogue/phase1Dialogue.ts`
- **Phaser 3 Game Layer**:
  - `src/game/config.ts`, `src/main.ts`
  - `src/game/events/GameBus.ts` (typed event bus decoupling Phaser scenes from DOM UI)
  - `src/game/systems/GameState.ts` (central deterministic state store with `localStorage` language persistence defaulting to `'hinglish'`)
  - `src/game/assets/PlaceholderArt.ts` (procedural illustrated 2D cartoon placeholder textures)
  - `src/game/entities/Player.ts` (Academic Weapon with WASD/Arrow movement and collision body)
  - `src/game/entities/Teammate.ts` (Gamer, Loverboy, Vibe Manager NPCs with live-localized name labels)
  - `src/game/interactions/InteractionManager.ts` (proximity detection, highlight ring, `E`/`Space` interaction)
  - `src/game/scenes/BootScene.ts`, `PreloadScene.ts`, `TitleScene.ts`, `HostelScene.ts`
- **DOM UI Overlays & Styles**:
  - `src/ui/LanguageSelector.ts` (pre-start title screen language picker + in-game settings modal)
  - `src/ui/HUD.ts` (compact room HUD, met-teammate counter, placeholder art indicator, language/title buttons)
  - `src/ui/InteractionPrompt.ts` (floating `[E / Space]` prompt)
  - `src/ui/DialoguePanel.ts` (plain-text `textContent` dialogue box with speaker/mood badges and keyboard controls)
  - `src/styles/main.css`
- **Assets & Docs**:
  - Placeholder directories under `public/assets/{backgrounds,characters,props,ui,effects,audio}/.gitkeep`
  - Updated `public/assets/ASSET_MANIFEST.md` and `docs/TASKS.md`

### Key Architecture Decisions
1. **Explicit Language Selection**: Default language is hardcoded to `'hinglish'` without browser auto-detection, persisted safely via `localStorage` with fallback. Switching languages in-game updates all DOM UI, NPC name labels, and active dialogue immediately without resetting progress.
2. **DOM Overlays + Phaser 3**: Kept Phaser focused on the 2D top-down hostel world, physics collisions, camera bounds, and sprites while rendering title, language selector, HUD, interaction prompts, and dialogue in accessible HTML/CSS overlays via `GameBus`.
3. **Plain-Text Dialogue Rendering**: All localized and dialogue strings render via `textContent` (never `innerHTML`), establishing the safety boundary required for Phase 4 AI variations.
4. **Clean Scene Transitions**: `TitleScene` and `HostelScene` unsubscribe all `GameBus` listeners on `SHUTDOWN` to prevent duplicate handlers when returning to the title screen and re-entering the room.

### Commands Run & Verification Results
- `npm install`: Passed (122 packages installed, 0 vulnerabilities).
- `npm run typecheck` (`tsc --noEmit`): Passed with 0 errors.
- `npm run lint` (`eslint src`): Passed with 0 errors/warnings.
- `npm run build` (`tsc --noEmit && vite build`): Passed (`dist/` built cleanly).
- `npm run dev -- --port 5173 --strictPort`: Started cleanly on port 5173.
- **Browser visual check**: Attempted via Chrome DevTools, but Chrome remote debugging (`DevToolsActivePort`) was not active on the host machine. Manual browser verification is still recommended by running `npm run dev` and opening `http://localhost:5173`.

### Known Limitations / Next Phase
- Visuals use clearly marked procedural placeholder art (`PlaceholderArt.ts` and `HostelScene.ts`).
- Gameplay systems (meters, countdown timer, 5 project milestones, task assignments, choices, random events) are intentionally deferred to **Phase 2**.
- Additional locations (Mess, Chai Tapri, Terrace) are intentionally deferred to **Phase 3**.
- AI dialogue endpoint is intentionally deferred to **Phase 4**.

---

## 2026-12-22 — Phase 1 Visual Refinement Pass

### Changes Implemented
1. **Lived-in Hostel Environment (`HostelScene.ts`, `PlaceholderArt.ts`)**:
   - Upgraded both hostel beds with wooden/iron frames, patterned checked bedsheets, rumpled blankets with folds, skewed pillows, tossed hoodie, charging phone, and open textbook/highlighter.
   - Upgraded study desk with glowing laptop (code/slides), stacked engineering textbooks, spiral notebook, sticky notes, pen stand, steel & plastic water bottles, cutting chai mug, snack wrapper, and floor extension board (`spike buster`) wired to the wall switchboard/fan regulator.
   - Added back-wall hostel details: corkboard with pinned timetable/deadline notes, retro poster, tube light fixture, wall hook with hanging towel, grilled window with pulled curtains and golden-hour sunlight spill.
   - Added walkable floor details: chappals/sliders, sneakers, two backpacks, snack packets, mesh dustbin with crumpled paper balls, overflowing laundry basket with stray clothes, and a striped woven Indian dhurrie/rug with fringe tassels.
2. **Illustrated 2D Characters & Idle Animations (`PlaceholderArt.ts`, `Player.ts`, `Teammate.ts`)**:
   - Rebuilt Player (Academic Weapon) and all three NPCs (Gamer, Loverboy, Vibe Manager) as `92×108` Canvas2D hand-drawn cartoon characters with distinct hairstyles, outfits, silhouettes, props (backpack/glasses, headphones/handheld, phone call, steaming cutting chai), and 2-frame idle animations.
3. **Room Composition, Framing & Ceiling Fan Fix (`HostelScene.ts`, `config.ts`, `main.css`)**:
   - Standardized room framing (`1280×740`) with responsive camera zoom fitting any desktop viewport without clipping furniture or leaving a dark right-hand strip.
   - Replaced the overlapping overhead ceiling fan sprite with a subtle rotating floor ceiling-fan shadow (`alpha: 0.065`, depth `3`) so the player never overlaps a fan visually.
4. **Y-Sorting & Shadows (`Player.ts`, `Teammate.ts`, `HostelScene.ts`)**:
   - Switched furniture and characters to foot-anchored Y-sorting (`depth = 100 + baseY`) with soft contact shadows and footprint colliders so characters walk naturally behind or in front of beds, desk, almirah, and NPCs.
5. **Subtle Terrazzo Floor & Interaction Readability (`HostelScene.ts`, `Teammate.ts`, `InteractionManager.ts`)**:
   - Reduced floor grid prominence to faint tile seams (`alpha: 0.16`) plus organic terrazzo speckles and wall ambient occlusion.
   - Added subtle floating icon beacons on interactable objects (laptop, bed, door), `💬`/`✓` indicators on NPC name tags, and a grounded golden proximity highlight ellipse.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors/warnings).
- `npm run build`: Passed (`dist/` built cleanly).
- **Browser screenshot capture**: Verified in headless Chrome at `1366×768` with 0 console errors.

---

## 2026-12-22 — Movement & Focus Input Hardening

### Root Cause
1. **Canvas Focus & Button Blur**: The Phaser `<canvas>` had `tabIndex = -1` and was never focused after clicking the DOM Start button, closing dialogue, or closing settings; clicking DOM buttons left focus outside the game canvas, and clicking the canvas did not restore keyboard focus.
2. **Title-to-Hostel Startup Race**: Clicking the DOM Start button before `TitleScene.create()` finished booting could emit `ui:start-game` before `TitleScene` subscribed, leaving the user stuck on the title screen instead of entering `HostelScene`.
3. **Single-Source Keyboard Polling**: Relying solely on Phaser's `keyCode`-based `KeyboardPlugin` made movement vulnerable to focus/blur transitions, Caps Lock, or scene-restart key state desync.

### Fixes Implemented
- Added `src/game/utils/focusCanvas.ts` (`focusGameCanvas()`) to blur active DOM buttons, set `canvas.tabIndex = 0`, and focus the canvas on `HostelScene.create()`, on `pointerdown`, and whenever dialogue/settings unlock.
- Hardened `src/game/entities/Player.ts` with a dual-source WASD + Arrow key tracker (`Phaser.Input.Keyboard` + `window` `keydown`/`keyup` normalized via `event.code` and `event.key`), automatic key reset on `window.blur` and movement lock, and clean listener teardown in `destroy()`.
- Explicitly enabled and reset Phaser's keyboard plugin in `HostelScene.create()` and wired `TitleScene.requestStartBeforeReady()` so early clicks on Start seamlessly transition into `HostelScene`.
- Verified in headless Chrome (`1366×768`): immediate canvas focus (`activeTag: CANVAS`, `tabIndex: 0`), diagonal WASD (`S+D`), Arrow keys (`ArrowLeft`, `ArrowUp`), furniture collision at Study Desk, interaction prompt (`[E / Space]`), `Esc` settings toggle, and `0` console errors.

---

## 2026-12-22 — WASD Fix + Cozy Hostel Atmosphere + Phase 2 Core Gameplay

### Priority 1 — WASD Input Fix & Automated Test
- **Root Cause**: `keyboard.addKey(W/A/S/D, false)` disabled Phaser capture on WASD (unlike Arrow keys which captured by default), and the window fallback listener was bubble-phase without `visibilitychange` cleanup.
- **Fix**: Enabled Phaser capture on `W/A/S/D`, moved the `event.code` + case-insensitive `event.key` listener to capture phase on `window`, added `visibilitychange` reset, and added a read-only `__GROUP_PROJECT_DEBUG__` hook for automated verification.
- **Automated Test**: Added `scripts/test-wasd.mjs` (`npm run test:wasd`), testing all 12 individual keys (`w`, `s`, `a`, `d`, `W`, `S`, `A`, `D`, `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) against actual player displacement — **12/12 PASS, 0 console errors**.

### Priority 2 — Cozy Boys' Hostel Atmosphere
- Added draped warm twinkling fairy lights along the top wall, layered sunset sky + golden-peach sunlight shafts, warm ambient evening tint, polaroid friend photos, retro poster, wall clock, hanging cap/towel.
- Added dedicated Gaming Corner (`prop_gaming_setup`) with subtle RGB LED glow, controller, headphones, and soda can beside Gamer.
- Added slouchy Beanbag (`prop_beanbag`), floor cushions, Bluetooth speaker & Phone crate (`prop_speaker_crate`), Maggi-style yellow noodle packets, snacks, extra bottles, and messier rumpled beds while keeping walkways spacious.

### Priority 3 — Phase 2 Core Gameplay
- **Deterministic Systems**: `GameState.ts`, `StatSystem.ts`, `TimeSystem.ts`, `TaskSystem.ts`, `EventSystem.ts`.
- **5 Milestones & Dependencies**: Research & Requirements (Vibe Manager best fit), Backend & Database (Gamer best fit, requires Research ≥ 50%), Frontend & UI (Player best fit, requires Research ≥ 50%), Presentation & Docs (Loverboy best fit), Integration & Final Testing (requires Backend ≥ 75% and Frontend ≥ 75%).
- **Teammate Choices & Assignment**: `DialoguePanel.ts` with Motivate, Roast, Pressure, and Support choices, recurring callback lines from `history`, and inline task assignment.
- **Activities & Random Events**: `ActivityPanel.ts` (Laptop Project Board, Bed Power Nap/Stretch, Phone Reels/Maggi, Run Summary/Replay) and `EventModal.ts` backed by 12 bilingual random events in `src/data/events/randomEvents.ts`.
- **HUD**: Compact illustrated top bar showing Room 204, Deadline countdown, Project %, Hunger, Energy, Focus, Morale, toast feedback, and Language/Title controls.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors/warnings).
- `npm run build`: Passed (`dist/` built cleanly).
- `npm run test:wasd`: Passed 12/12 individual key movement checks (`w/a/s/d`, `W/A/S/D`, Arrows) with 0 console errors.
- End-to-end Phase 2 browser verification: Verified redesigned hostel room, Laptop Project Board (5 milestones, dependency locks, teammate assignment, personal work updating deadline `12h 00m → 11h 15m` and project `5% → 19%`), Phone/Snacks interaction, and 0 console errors.

---

## 2026-12-22 — Phase 3: Mess, Chai Tapri & Hostel Terrace

### Changes Implemented
- **New Illustrated Props (`src/game/assets/LocationArt.ts`)**: Added Canvas2D textures for Mess (`prop_mess_counter`, `prop_mess_table`, `prop_water_cooler`), Chai Tapri (`prop_chai_stall`, `prop_chai_bench`, `prop_chai_stool`), and Terrace (`prop_water_tank`, `prop_terrace_bench`, `prop_potted_plant`).
- **Three Walkable Locations**:
  - `MessScene.ts`: Stainless-steel serving counter, 3 dining tables with steel thalis, water cooler, menu board, Gamer & Vibe Manager banter, and Full Hostel Thali / Quick Samosa & Chai eating actions.
  - `ChaiScene.ts`: Twilight roadside chai tapri with warm glowing string lights, awning, kettle & cutting glass rack, benches, stools, Loverboy & Vibe Manager hangout, Cutting Chai / Bun Maska orders, and Gossip / Playful Roast / 2 AM Philosophy conversation choices with callbacks.
  - `TerraceScene.ts`: Sunset rooftop with distant campus silhouettes, safe chest-high parapet, overhead black water tank, potted plants, sunset bench, drifting breeze particles, and quiet heartfelt rooftop talks.
- **Connected Campus Transitions**: Hostel Corridor Door opens the Campus Travel Menu (`Mess 10m`, `Chai Tapri 10m`, `Terrace 5m`); each location has a bottom exit (`🏠`) returning to Room 204 while preserving all state (deadline, meters, tasks, teammate assignments, history, language).
- **Location-Specific Random Events**: Added Mess, Chai Tapri, and Terrace events in `src/data/events/randomEvents.ts` and location-aware filtering in `EventSystem.ts`.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors/warnings).
- `npm run build`: Passed (`dist/` built cleanly).
- `npm run test:wasd`: Passed 12/12 individual W/A/S/D and Arrow movement checks with 0 console errors.
- `npm run test:phase3`: Passed full 4-location tour (`Room 204 → Hostel Mess → Room 204 → Chai Tapri → Room 204 → Hostel Terrace → Room 204`), verifying WASD movement inside every location, HUD location updates, deadline/hunger persistence across transitions, and 0 console errors.

---

## 2026-12-22 — UX Polish: Arrow-Only Hint & Progressive Story Onboarding (Episodes 1–6)

### Changes Implemented
1. **Removed WASD Label (Kept WASD Working)**:
   - Updated `title.controlsSummary`, `hud.controlsHint`, and `settings.guideControls` in both `hinglish.ts` and `en.ts` to show only Arrow Keys (`Arrow Keys: Chalo` / `Arrow Keys: Move`). WASD remains fully active in `Player.ts`.
2. **Progressive Story-Driven Onboarding (`src/game/systems/OnboardingSystem.ts`)**:
   - **Episode 1 — Welcome to Room 204**: Minimal HUD (`Room 204` + compact `Episode 1/6` story pill + `Skip`), teaches movement and talking to a teammate.
   - **Episode 2 — The Project Situation**: Reveals Deadline & Project % in HUD; prompts player to check the Study Desk & Laptop.
   - **Episode 3 — Everyone Has a Job**: Reveals Morale meter, 4 dialogue choices (Motivate, Roast, Pressure, Support), and task assignments.
   - **Episode 4 — Take a Breather**: Reveals Hunger, Energy, and Focus meters and unlocks Bed rest & Phone/Snacks activities.
   - **Episode 5 — Everything Is Going Wrong**: Unlocks Random Events and triggers the starter hostel Wi-Fi event so players experience choice consequences.
   - **Episode 6 — Explore Campus**: Unlocks the Corridor Door Campus Travel menu (Mess, Chai Tapri, Terrace); visiting a campus location completes onboarding.
3. **Persistence, Skip & Settings Guide**:
   - Persists onboarding state in `localStorage` (`group-project-exe:onboarding`) so returning players resume where they left off without repeating completed episodes.
   - Added inline `Skip` button on the Episode cue bar plus a **Controls & Quick Guide** section and **Skip / Replay Onboarding** toggle inside the Settings modal (`LanguageSelector.ts`).

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors/warnings).
- `npm run build`: Passed (`dist/` built cleanly).
- `npm run test:wasd`: Passed 12/12 individual W/A/S/D and Arrow movement tests.
- `npm run test:onboarding` (`scripts/test-onboarding.mjs`): Passed — verified no WASD text in title/HUD hints, Episode 1 minimal HUD, Episode 1→2→3→4 progression, reload resuming at Episode 4/6 from `localStorage`, and Skip button cleanly unlocking free-play.
- `npm run test:phase3`: Passed 4-location tour & state persistence with 0 console errors.

---

## 2026-12-22 — Player Experience & Presentation Redesign

### Changes Implemented
1. **Editorial Title Screen & Save/Continue (`TitleScene.ts`, `LanguageSelector.ts`, `GameState.ts`)**:
   - Replaced the card-based title screen with a warm hand-drawn editorial cover (`Fraunces`, `Plus Jakarta Sans`, `IBM Plex Mono`), sunset hostel window + desk/chai illustration, clean vertical indie menu (`New Game`, `Continue`, `Settings`, `Credits`), and inline `Hinglish | English` toggle.
   - Added automatic run save/load persistence in `localStorage` so `Continue` resumes saved location, deadline, tasks, and meters.
2. **Illustrated 4-Page Storybook Introduction (`StoryIntro.ts`)**:
   - Added a skippable, replayable 4-spread illustrated introduction before entering Room 204 explaining the 30-mark assignment, squad personalities, finite time/energy, and ending stakes in both Hinglish & English.
3. **Restrained Indie Corner HUD (`HUD.ts`, `main.css`)**:
   - Reduced permanent gameplay HUD to a single compact top-left panel with ONLY **Deadline**, **Project %**, **Hunger**, and **Energy**.
   - Removed the visible Focus meter and permanent bottom controls/onboarding banners; replaced with a clean auto-fading contextual cue and understated top-right `Settings` button.
   - Removed emoji icons from world beacons, NPC tags, and task badges in favor of restrained editorial dots and typography.
4. **Visual Action Sequences & 4 Classroom Endings (`ActionCinematic.ts`, `EndingScene.ts`, `EndingSystem.ts`, `ActivityPanel.ts`)**:
   - Added animated Canvas2D sequences for **Eating** (steaming steel thali / noodles), **Sleeping** (night moon, advancing clock, breathing blanket), and **Campus Travel**.
   - Built `EndingScene.ts` (illustrated Indian college classroom with chalkboard, projector screen, professor podium, 4 teammates, sequenced reactions, animated grade stamp, and final summary/replay) with all 4 deterministic endings (`Absolute Cinema`, `Barely Submitted`, `Chai Fellowship`, `Blame Game`) and clean overlay dismissal on `scene:ending-ready`.
5. **Natural Indian College Humour (`phase2Dialogue.ts`, `randomEvents.ts`, `EndingSystem.ts`)**:
   - Added balanced, light-hearted Indian college political/election satire in both Hinglish and English.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors/warnings).
- `npm run build`: Passed (`dist/` built cleanly).
- `npm run test:wasd`: Passed 12/12 individual W/A/S/D and Arrow movement assertions (0 console errors).
- `npm run test:redesign` (`scripts/test-redesign.mjs`): Passed — visually verified editorial Title Screen, 4-page Story Intro, compact 4-item corner HUD (no Focus/Morale bars), Sleeping sequence, Eating sequence, and Classroom Ending sequence (`Absolute Cinema`, `A+` grade stamp & summary) with 0 console errors.

---

## 2026-12-22 — Interaction, Dialogue, Task Follow-Up & Original Soundtrack Polish

### Changes Implemented
1. **Spoken Dialogue Lines & Two-Character Conversation Animations (`phase2Dialogue.ts`, `DialoguePanel.ts`, `Player.ts`, `Teammate.ts`, `HostelScene.ts`)**:
   - Replaced generic choice buttons with character-specific spoken sentences in both Hinglish & English.
   - Added 2-beat conversation flow: player speaks and plays reaction tween (`smile`, `reassure`, `tease`, `serious`), followed by NPC reaction tween (`excited`, `laugh`, `smile`, `annoyed`, `sad`), persistent emotional state update (`happy`, `relaxed`, `neutral`, `annoyed`, `stressed`, `disappointed`, `excited`), and context-sensitive reply.
2. **Carry Task / Follow-Up & Redesigned Laptop Workspace (`TaskSystem.ts`, `TimeSystem.ts`, `ActivityPanel.ts`, `DialoguePanel.ts`)**:
   - Teammates independently progress assigned tasks over time based on skill fit, persistent emotional state, and coordination; autonomous task completion emits a contextual notification + completion chime.
   - Added live **Task Follow-Up** spoken dialogue lines when talking to an assigned teammate, reflecting real task progress and `delayed` / `in_progress` / `complete` status.
   - Redesigned Laptop workspace to clearly show owner (`GAMER`, `LOVERBOY`, `VIBE MGR`, `Your task`, `Unassigned`), status (`Blocked`, `Delayed`, `In Progress`, `Completed`), and **Take Over** / **Work Myself** actions.
3. **Expanded Visual Activity Sequences & Time Deduction Feedback (`ActionCinematic.ts`, `HUD.ts`, `TimeSystem.ts`)**:
   - Added illustrated Canvas2D sequences for **Reels** (cycling funny college reels), **Work** (typing code at laptop), **Stretch**, and **Chai**, with a clean `Skip` option.
   - Added an animated clock-delta badge below the corner HUD (`21:00 → 21:10 (-10m) · Gamer`) synced to the single authoritative `advanceTime()` call.
4. **Original Dynamic Background Music & Ambient Sound (`AudioManager.ts`, `LanguageSelector.ts`, `HUD.ts`, all scenes)**:
   - Built an original procedural Web Audio API soundtrack with 7 distinct location tracks (`title`, `intro`, `hostel`, `mess`, `chai`, `terrace`, `classroom`), smooth crossfades, deadline urgency adaptation, ending chord resolutions, location-specific ambience, and 8 interaction SFX.
   - Added Master, Music, and Ambience/SFX sliders + Mute toggle in Settings and an unobtrusive gameplay `Mute/Unmute` button, persisted in `localStorage` (`group-project-exe:audio`) with autoplay-safe unlock.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors/warnings).
- `npm run build`: Passed (`dist/` built cleanly).
- `npm run test:wasd`: Passed 12/12 individual W/A/S/D and Arrow movement assertions (0 console errors).
- `npm run test:polish` (`scripts/test-polish.mjs`): Passed in headless Chrome (`1366×768`) — verified spoken Hinglish choices, player→NPC reaction flow, visible time-deduction badge (`21:00 → 21:10 (-10m) · Gamer`), live task follow-up line, autonomous teammate task progression (`15% → 29%`), redesigned Laptop workspace labels, Reels cinematic (`Reels Scroll Karo (20m)`), and persisted Audio mute toggle with 0 console errors.








## Chaos, Side Quests, Phone System & Faculty Bomb Update

- **Side Quest System (`src/data/quests/sideQuests.ts`, `src/game/systems/QuestSystem.ts`)**: Added 7 optional bilingual side quests (*Bro, Just One Chai*, *Missing Pendrive*, *Urgent Poster Bana De*, *Setup Fix Karna Hai*, *Faculty Ko Message Kar*, *Maggi Emergency*, *Find the Right PPT*) with expiry windows, single authoritative time deductions via `advanceTime()`, balanced stat/trust/task rewards, group chat reactions, and save persistence. Keeps 1–2 quests temptingly available at a time.
- **Disaster Events (`src/data/events/disasterEvents.ts`, `src/game/systems/ChaosSystem.ts`, `src/ui/DisasterModal.ts`)**: Added 5 dramatic bilingual hostel/project disaster alerts (Wi-Fi blackout, wrong upload, PPT corruption, wrong group chat leak, task misunderstanding) with reduced-motion-safe full-screen editorial modals, real time/stat/task choices, and panic messages pushed to Group Chat.
- **Phone System (`src/game/systems/PhoneSystem.ts`, `src/ui/PhoneUI.ts`, `src/ui/HUD.ts`)**: Added an illustrated smartphone overlay accessible from the top-right HUD button (with live unread badge) and the `P` keyboard shortcut in every explorable location (Hostel, Mess, Chai Tapri, Terrace). Includes 4 tabs: **Chat**, **Faculty**, **Updates** (live task board + chronological notifications), and **Quests**. Fully bilingual and persisted in saves.
- **The Faculty Bomb (`src/data/events/facultyBombs.ts`, `src/game/systems/TimeSystem.ts`, `src/game/systems/EndingSystem.ts`)**: Added 4 last-minute faculty requirement bombs that trigger deterministically once per run when `timeRemaining <= 120`. Sends the official notice to the Phone Faculty tab and group chat panic first, displays the urgent Faculty modal, and applies `facultyBomb.penaltyApplied` to the final Classroom ending evaluation if ignored.
- **Verification**: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:wasd` (12/12), `npm run test:redesign` (6/6), `npm run test:polish` (6/6), and `npm run test:chaos` (13/13) all passed with 0 console errors.

## Final Polish & Stability Pass (Release Candidate)

- **Cinematic Location Transitions (`src/ui/LocationTransition.ts`)**: Added smooth camera zoom-in, GPU-friendly `backdrop-filter: blur(8px)` fade overlay, illustrated location title cards (`ROOM 204`, `THE MESS`, `CHAI TAPRI`, `THE TERRACE`), `transition_whoosh` SFX, anti-double-trigger guard, failsafe unlock timer, and full `prefers-reduced-motion` support.
- **8-Hour Deadline & Rebalanced Pacing (`GameState.ts`, `TimeSystem.ts`, `TaskSystem.ts`, `ActivityPanel.ts`, `PhoneSystem.ts`)**: Reduced total run deadline from 12h (`720m`) to 8h (`480m`, `01:00 AM → 09:00 AM`), tuned work (`35m`), nap (`35m`), chai (`15m` with diminishing energy returns via `chaiBoostCount`), terrace (`20m`), and autonomous teammate work so every decision has real opportunity cost while staying completable.
- **Deadline Urgency Stages & Character Panic (`TimeSystem.ts`, `Teammate.ts`, `AudioManager.ts`, `DeadlinePanicModal.ts`)**: Implemented 3h (Stage 1: reminders), 2h (Stage 2: anxious tempo + urgent music + vignette), 1h (Stage 3: full panic mode with distinct per-character pacing/fidgeting/gesturing animations, chaotic group chat, critical HUD pulse, intense music), and 0h (contextual Deadline Panic sequence with 3 teammate reactions transitioning cleanly into `EndingScene`).
- **Center-Screen Queued Time Feedback (`HUD.ts`, `main.css`)**: Moved time-deduction feedback to center screen (`01:00 → 01:30 / -30 MINUTES / reason`) with non-overlapping queue, severity styling for major deductions (`>= 25m`), and subtle camera impact shake.
- **Passive Hunger/Energy Drain & Consequences (`TimeSystem.ts`, `TaskSystem.ts`, `Player.ts`, `AudioManager.ts`)**: Added proportional passive hunger (`0.22/m`) and energy (`0.16/m`) drain, `stomach_rumble` SFX, low/critical work efficiency penalties (`0.78x` / `0.58x`), tired walk speed/idle cues, and critical HUD highlights.
- **Diegetic Wayfinding Labels (`HostelScene.ts`, `MessScene.ts`, `ChaiScene.ts`, `TerraceScene.ts`, `locales/`)**: Added clear bilingual signposts pointing out the Laptop (`Laptop · Tasks ↓`), Bed (`Bed · Sleep ↓`), Food/Snacks (`Food & Snacks ↓`), Door (`↑ Door · Campus`), Mess Counter, Chai Counter, and Sunset Bench, plus a room-location map in the Settings Quick Guide.
- **Release Verification**: `typecheck`, `lint`, `build`, `test:release` (11/11), `test:chaos` (13/13), `test:wasd` (12/12), `test:polish` (6/6), and `test:redesign` (6/6) all passed with 0 console errors.
