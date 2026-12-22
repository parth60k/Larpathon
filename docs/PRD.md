# Product Requirements Document

## 1. Product summary

**GROUP PROJECT.exe** is a compact browser game about the chaos, humour and friendship of an Indian college group project. The player is the Academic Weapon: the person trying to coordinate three very different teammates and submit a project before the deadline.

The experience should feel familiar rather than generic. The humour comes from believable college moments, recurring jokes, Hinglish banter, small acts of friendship and the tension between locking in and taking a break.

## 2. Product goals

1. Make players recognise their own college group in the characters and situations.
2. Make choices matter through visible, understandable consequences.
3. Keep the game immediately playable and easy to understand.
4. Use AI meaningfully without making gameplay dependent on AI availability.
5. Support both Hinglish and English from the first playable build.
6. Deliver a polished, short experience suitable for a browser-based hackathon submission.

## 3. Non-goals

- Multiplayer or online co-op.
- Playing as all four teammates.
- A huge open world or campus simulation.
- Complex combat, crafting, inventory or economy systems.
- AI deciding task progress, stat changes, grades or endings.
- Endless AI chat or unrestricted free-form conversation.
- Voice acting or lip-sync in the MVP.

## 4. Target experience

A first-time player should be able to:
- Understand the premise within 20 seconds.
- Move around and interact without a tutorial wall.
- Meet the three teammates and understand their personalities.
- Make a few funny but meaningful choices.
- Visit the mess, chai tapri or terrace when useful.
- Complete or fail the project and see a personalised classroom ending.

Target session: approximately 8–15 minutes. The in-game deadline should create pressure without making the game feel rushed or unfair.

## 5. Core loop

1. Check the project and teammate situation in the hostel room.
2. Talk to teammates, assign or progress tasks, and respond to interruptions.
3. Decide whether to work, eat, rest, scroll, or visit another location.
4. Handle random events and recurring conversations.
5. Return to the room, integrate the work and submit.
6. Watch the classroom ending and grade reveal.

## 6. Locations

### Hostel room — main hub
- Main gameplay scene and starting location.
- Laptop/project interaction, three teammate NPCs, beds, desk, fan, window and lived-in student clutter.
- Task progress, teammate availability and key interactions.
- Random events can trigger here.

### Mess — food/restoration scene
- Short transition/cinematic, not a second large gameplay map in MVP.
- Eating restores hunger and may recover a little energy.
- Consumes in-game time.
- Can include a small conversation or mess-food joke.

### Chai tapri — social scene
- Conversation-focused scene.
- Banter, gossip, silly debates and philosophical mode.
- A short visit can improve team morale or trust, but consumes time.
- Dialogue choices can affect relationships and future callbacks.

### Terrace — quiet/emotional scene
- Sunset, open sky, breeze, distant campus ambience.
- Restores some mental energy/morale at a time cost.
- Unlocks quieter conversations and friendship moments.
- Keep the visual calm and warm, not another task dashboard.

The classroom is an ending scene, not an explorable location.

## 7. Characters

### Player: Academic Weapon
- The only playable character.
- Wants the project submitted properly.
- Strong focus and task discipline, but can overwork and burn out.
- Player movement and interactions are controlled directly.

### Gamer
- Distractible and prone to “one last match”.
- Surprisingly good at debugging/problem-solving.
- Responds to playful competition and some roasts.
- Repeated harsh pressure can reduce morale.

### Loverboy
- Sometimes disappears into calls/messages.
- Strong at presentation, communication and explaining the project.
- Relationship jokes should remain playful, not cruel or threatening in a way that becomes genuinely abusive.
- Can become defensive if repeatedly pressured.

### Vibe Manager
- Suggests chai, terrace and breaks.
- Good at research, ideas and maintaining morale.
- Can derail the schedule, but is not useless.
- Has the strongest philosophical and absurd conversation pool.

Each NPC has a small state: energy/availability, morale, trust and current activity. Avoid building elaborate autonomous schedules in MVP.

## 8. Gameplay systems

### Player meters
Keep the HUD readable. MVP meters:
- **Hunger:** eating restores it; low hunger can reduce work efficiency.
- **Energy:** sleep/rest restores it; working while depleted is inefficient.
- **Focus:** working and distractions affect it; low focus slows progress.
- **Stimulation** (fictional short-term reward meter, labelled “Dopamine” only if desired): scrolling gives a short boost but costs time and can reduce focus. This is a game abstraction, not a real medical measure.

### Team-level values
- **Morale:** affected by breaks, supportive choices and stressful events.
- **Trust:** affected by how the player treats teammates.
- **Coordination:** affects efficiency and integration risk.

Do not show every hidden variable in the HUD. Surface only what helps the player make decisions.

### Project milestones
Use five meaningful milestones rather than many tiny tasks:
1. Research and requirements.
2. Backend/database.
3. Frontend/UI.
4. Presentation/documentation.
5. Integration and final testing.

Research unlocks the development work. Frontend and backend can progress in parallel. Integration requires both to reach a threshold. Presentation can progress in parallel. Testing requires integration.

Assign tasks to suitable teammates for bonuses. The player can work on a task personally. A wrong assignment should be a setback, not a dead end.

### Time
Use a single in-game countdown/deadline. Every meaningful action has a clear time cost. Travel between locations should cost a small amount. Breaks are not always bad: a well-timed break can improve efficiency enough to repay some of its cost.

### Choices
Use four broad response styles where appropriate:
- Motivate
- Roast
- Pressure
- Negotiate/support

Each choice has authored, deterministic effects on stats/relationships. AI may vary the wording but cannot invent or apply effects.

## 9. Random events and conversations

- Events should be selected from a curated, authored event pool.
- Trigger based on time, location, progress and character state.
- AI can generate a language-matched variation of an approved event, but it cannot create new mechanics or stat effects.
- Include recurring callbacks using a small history of prior event IDs and player choices.
- Avoid repeating the same event too frequently.
- Mix project interruptions, campus/hostel life, comedy and emotional beats.

Example event themes:
- Wi-Fi drops before a push.
- Nobody knows which PPT is final.
- “I thought you were doing backend.”
- Laptop update at the worst moment.
- Attendance/lecture reminder.
- Someone deleted or overwrote the wrong file.
- Teacher changes the submission expectation.
- Teammate unexpectedly contributes something excellent.
- The group starts a philosophical conversation and loses track of time.

## 10. Language selection and localisation

A language selection screen appears before the player starts a new game.

- **Default:** Hinglish.
- **Alternative:** English.
- The choice must be explicit and visible; do not infer language from browser settings.
- Show two clear buttons/cards: `Hinglish` and `English`.
- Include a small preview line for each language.
- The selected language is used consistently for menus, HUD labels, tutorial hints, dialogue, events, notifications and ending text.
- Store the preference locally so it is remembered on later visits, but allow changing it from the title/settings screen.
- Changing language must not reset game progress unless the player starts a new run.
- Use a central localisation dictionary for all static UI strings.
- Maintain separately authored Hinglish and English dialogue. Do not mechanically translate Hinglish slang word-for-word.
- AI requests must include the selected language and strict output requirements.
- If AI fails, use the authored fallback content in the selected language.

Hinglish writing style: natural Roman-script Hindi-English used by Indian college students; casual, readable and not overloaded with slang. English should sound like natural student conversation, not formal corporate copy.

## 11. AI feature

AI is an optional dynamic content layer:
- Context-aware teammate dialogue.
- Variations of approved random events.
- Chai/terrace conversation packs.
- Occasional callback lines based on recent game history.
- Optional end-of-run team recap.

AI never controls:
- Player movement.
- Timers.
- Task progress.
- Stat changes.
- Character availability state.
- Event eligibility.
- Grades or endings.

All core gameplay must work with the AI endpoint offline/unavailable by using local authored dialogue.

## 12. Endings

At least four outcome variations:
- **Absolute Cinema:** strong submission and healthy team coordination.
- **Barely Submitted:** submitted just in time with a tired team.
- **Blame Game:** incomplete/poor submission and strained relationships.
- **Chai Fellowship:** deadline missed after too many detours, but the group remains close.

Show a classroom presentation cinematic. A grade sheet appears with a grade calculated deterministically from project completeness, deadline and quality/coordination. Show a failure/crash-out reaction for poor outcomes. Aim for 6–10 seconds, with skip/replay controls.

## 13. Accessibility and usability
- Keyboard movement (WASD and arrow keys).
- Clear interaction prompt when near an object/NPC.
- Readable dialogue text and adequate contrast.
- Pause/mute controls.
- Avoid relying on colour alone for stat meaning.
- Language can be changed from title/settings.
- Provide a reduced-motion option if feasible.

## 14. Success criteria
- The game launches in a browser with no setup by the player.
- Player can move, interact, visit all four locations and finish a run.
- Both languages cover all UI and core dialogue paths.
- At least 10 authored random events exist in both language variants.
- AI endpoint failure does not block gameplay.
- At least four distinct ending outcomes are reachable.
- No critical gameplay state can be changed by AI-generated text.
