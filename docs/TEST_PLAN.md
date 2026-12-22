# Test Plan

## 1. Build and startup
- Fresh install succeeds.
- Development server starts.
- Production build succeeds.
- No uncaught runtime errors on initial load.

## 2. Language selection
- First launch defaults to Hinglish.
- English can be selected before starting.
- All title, HUD, prompts, dialogue, event and ending text follows the selection.
- Preference persists after refresh.
- Player can change language without corrupting an active run.
- AI fallback content matches selected language.

## 3. Movement and interaction
- WASD and arrow keys both work.
- Player cannot walk through solid furniture/walls.
- Interaction prompt appears only within range.
- Interacting with each NPC opens the correct conversation.
- Scene transitions do not leave duplicate input handlers or broken state.

## 4. Gameplay state
- Meters remain between 0 and 100.
- Time costs are applied once per action.
- Task dependencies are enforced.
- Task assignment bonuses and penalties are deterministic.
- Event repetition is controlled.
- Ending grade is deterministic for the same final state.

## 5. Locations
- Mess restores hunger and consumes time.
- Chai scene changes morale/trust only through authored choices.
- Terrace restores the intended meter and consumes time.
- Returning to hostel preserves state.

## 6. AI
- Valid response renders as plain text.
- Wrong language is rejected or falls back.
- Invalid JSON/schema falls back.
- Timeout/network error falls back.
- AI cannot modify game stats/tasks/time/grade.
- API secret is absent from browser bundle and network-visible frontend config.

## 7. Endings
- Each ending can be reached using test states.
- Grade sheet displays the correct grade.
- Cinematic timing is within target and can be skipped.
- Restart starts a clean run while retaining language preference.

## 8. Manual smoke-test checklist
- [ ] Start in Hinglish.
- [ ] Switch to English and start.
- [ ] Move to and talk with all three NPCs.
- [ ] Work on a task.
- [ ] Visit mess, eat and return.
- [ ] Visit chai tapri and select a conversation choice.
- [ ] Visit terrace and trigger a calm conversation.
- [ ] Trigger at least one random event.
- [ ] Finish a successful run.
- [ ] Force a failed run.
- [ ] Disable AI and repeat a conversation.
