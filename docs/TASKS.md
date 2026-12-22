# Build Plan and Task Breakdown

## Phase 0 — Foundation (completed)
- [x] Create Vite + TypeScript + Phaser project.
- [x] Add docs and README.
- [x] Add lint/typecheck/build scripts.
- [x] Add `.env.example`; no real secrets.
- [x] Create placeholder asset folders and manifest.
- [x] Commit baseline.

**Exit criteria:** project installs, runs and builds; architecture/docs exist; no gameplay scope creep.

## Phase 1 — Visual prototype (completed)
- [x] Boot/preload/title scenes.
- [x] Language selector appears before Start.
- [x] Hinglish selected by default; English selectable.
- [x] Hostel background and player sprite.
- [x] WASD/arrow movement and collision.
- [x] Three NPCs placed in room.
- [x] Interaction prompt and simple dialogue.
- [x] Basic camera/world bounds.
- [x] Placeholder assets clearly marked.

**Exit criteria:** player can move around the hostel and interact with each teammate in both languages.

## Phase 2 — Core gameplay (completed)
- [x] Central game state and deterministic systems.
- [x] Player meters and team morale/trust/coordination.
- [x] Five project milestones and dependencies.
- [x] Teammate assignment and skill bonuses.
- [x] Work/rest/phone actions.
- [x] Countdown and action time costs.
- [x] Choice effects and recurring callback history.
- [x] At least 10 random events in both languages.

**Exit criteria:** a complete run can be played using local authored content with no AI.

## Phase 3 — Locations and scenes (completed)
- [x] Mess scene and eat sequence.
- [x] Chai tapri conversation scene.
- [x] Terrace sunset/rest scene.
- [x] Transitions and return to hostel.
- [x] Time costs and state effects.
- [x] Conversation pools in both languages.

**Exit criteria:** all four locations are visitable and have meaningful gameplay purpose.

## Phase 4 — AI
- [ ] Server-side Gemini endpoint.
- [ ] Environment variable for API key.
- [ ] Strict request/response schema.
- [ ] Language-aware prompts.
- [ ] Approved event/conversation IDs only.
- [ ] Fallback dialogue and timeout.
- [ ] Cache and rate limit.
- [ ] Verify no key in frontend build.

**Exit criteria:** AI produces valid language-matched variations; turning AI off does not break the game.

## Phase 5 — Endings and polish
- [ ] Deterministic grade calculation.
- [ ] Classroom scene.
- [ ] 6–10 second success/failure cinematic.
- [ ] Dynamic grade sheet.
- [ ] Four ending variants.
- [ ] Sound effects/music ambience.
- [ ] Pause, mute, replay and skip.
- [ ] Responsive title/results screens.

**Exit criteria:** all endings are reachable and presentation works reliably.

## Phase 6 — Submission
- [ ] Deploy live game.
- [ ] Public GitHub repository.
- [ ] 90-second public video demo.
- [ ] Thumbnail (3:2, under 5 MB).
- [ ] Screenshots/gallery.
- [ ] Project overview and two-sentence elevator pitch.
- [ ] Final smoke test in a clean browser.

## Working rules for Antigravity
- Implement one phase at a time.
- Before editing, inspect the existing repository.
- Do not overwrite working code without explaining why.
- After each phase, run typecheck, build and relevant tests.
- Report changed files, commands run, test results and known issues.
- Do not claim a feature is complete unless it was run and verified.
- Keep a `docs/IMPLEMENTATION_LOG.md` with decisions and issues.
