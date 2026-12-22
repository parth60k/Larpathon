# Game Design Document

## 1. Premise

You are the Academic Weapon in a four-person college project group. The deadline is approaching. Your teammates are talented in their own ways, but their priorities are… complicated.

The goal is not simply to maximise work. The player must balance project progress, personal needs and team relationships.

## 2. Controls

- WASD / arrow keys: move.
- E / Space: interact.
- Esc: pause.
- Mouse: select dialogue choices and UI.
- Keep controls configurable only if time allows.

## 3. Main HUD

Keep it compact:
- Deadline/time remaining.
- Project completion.
- Hunger.
- Energy.
- Focus.
- Team morale indicator.

Stimulation can be visible in the phone interaction or a compact meter, but do not overload the HUD. Trust and coordination may remain hidden or appear in a team panel.

## 4. Interaction examples

### Hostel room
- Laptop: work on an available task.
- Teammates: talk, assign work, motivate, roast, pressure or negotiate.
- Bed: nap/rest.
- Phone: scroll for a short stimulation boost at a time/focus cost.
- Door: travel to another location.

### Mess
- Eat meal: hunger improves; time passes.
- Optional quick teammate banter.

### Chai tapri
- Buy chai: small energy/morale benefit; time passes.
- Start conversation: choose from light, roast, gossip or philosophical topics.
- Some conversations create callbacks.

### Terrace
- Sit and relax: mental/team recovery; time passes.
- Trigger sunset conversation when conditions allow.

## 5. Task milestones

1. Research and requirements — Vibe Manager is a good fit.
2. Backend/database — Gamer is a good fit.
3. Frontend/UI — Academic Weapon/player is a good fit.
4. Presentation/documentation — Loverboy is a good fit.
5. Integration/testing — requires backend and frontend progress.

Keep task work as a short interaction/progress action rather than a coding minigame in the MVP. The challenge is coordination and time management.

## 6. Sample event catalogue

Use these as seed ideas; write both language variants in the data files:
- Wi-Fi disconnects before a push.
- “Which file is the final PPT?”
- “I thought you were doing backend.”
- Laptop update appears at the worst time.
- Someone asks about tomorrow's attendance.
- Gamer says “one last match”.
- Loverboy returns with “sorry, call aa gaya tha”.
- Vibe Manager proposes chai.
- Teammate discovers a useful bug fix.
- The wrong project folder gets opened.
- Teacher sends a submission reminder.
- A teammate quietly takes over a task when the player is exhausted.
- Power cut / charging scramble.
- Mess menu disappointment.
- Someone asks “project mein AI use kiya kya?”

## 7. Tone guide

- Funny, warm, self-aware and recognisably Indian college life.
- Hinglish should be natural Roman-script Hindi-English.
- English should be casual student English.
- Teasing is allowed; cruelty, slurs and humiliating personal attacks are not the tone.
- Do not make every character a caricature. Each teammate should have a genuine skill and a moment to help.
- Mix chaos with small moments of friendship.

## 8. Endings and grading

Compute grade locally from:
- Total project milestone completion.
- Whether integration/testing was completed.
- Remaining time / deadline status.
- Team coordination and morale.

Do not let AI determine grade.

Suggested outcomes:
- Absolute Cinema: high completion, testing done, decent coordination.
- Barely Submitted: submitted on time, moderate quality, exhausted team.
- Blame Game: low completion or poor coordination.
- Chai Fellowship: deadline missed, but relationships remain positive.

Ending cinematic beats:
1. Fade from gameplay.
2. Team enters/stands in classroom.
3. Project/presentation appears.
4. Teacher reviews.
5. Grade sheet reveal.
6. Celebration or awkward silence/crash-out.
7. Results and replay.

Target 6–10 seconds; allow skip after the first playthrough.

## 9. Replayability

- Different event order and conversation variations.
- Relationship callbacks.
- Multiple endings.
- Optional visits and choices.
- AI variations must remain bounded by approved content and not change game rules.
