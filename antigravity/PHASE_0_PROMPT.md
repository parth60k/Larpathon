# Antigravity execution prompt — Phase 0

You are the implementation agent for **GROUP PROJECT.exe**. Read every file in `docs/` and the root README before making changes.

## Locked product decisions

- Illustrated 2D hand-drawn/cartoon-inspired art.
- Top-down camera.
- One playable protagonist: Academic Weapon.
- Three NPC teammates: Gamer, Loverboy, Vibe Manager.
- Locations: hostel room, mess, chai tapri, terrace.
- Dialogue: hybrid authored + AI-generated variations.
- Languages: Hinglish (default) and English.
- Language selection must appear before the player starts a new game.
- Phaser 3 + TypeScript + Vite.
- AI is a content layer only. Deterministic TypeScript owns all game state and outcomes.

## Your Phase 0 tasks

1. Inspect the current repository. If it is empty, initialise the project. If it already contains work, preserve it and adapt carefully.
2. Create a Vite + TypeScript + Phaser 3 application with a minimal working Boot/Preload/Title scene.
3. Add a title screen with the game name, a language selector and a Start button. Hinglish must be selected by default. English must be selectable before starting.
4. Add central localisation modules for `hinglish` and `en`, including all title-screen text and a small sample of HUD/dialogue text. Do not hardcode user-facing strings in scenes.
5. Persist language preference using localStorage, with safe fallback to Hinglish.
6. Add placeholder folders for backgrounds, characters, props, UI, effects and audio. Add `public/assets/ASSET_MANIFEST.md` describing planned assets and marking them as placeholders.
7. Add the documentation files from `docs/` to the repository if they are not already present. Do not replace more complete existing docs without reviewing them.
8. Add `.env.example` with placeholder variable names only. Never create or commit a real API key.
9. Add scripts for `dev`, `build`, `typecheck` and, if practical, `lint`.
10. Add `docs/IMPLEMENTATION_LOG.md` recording what was created, decisions, commands run, test outcomes and outstanding issues.

## Important language requirements

- Hinglish is Roman-script Hindi-English, natural Indian college speech.
- English is natural casual student English.
- The selected language must affect the UI immediately.
- The choice must persist across refresh.
- Provide a way to return to language selection from the title/settings screen.
- Do not use browser-language auto-detection instead of the explicit selector.

## Strict scope boundaries

Do NOT build the full game in Phase 0.
Do NOT generate the full set of art assets yet.
Do NOT implement AI calls yet.
Do NOT add multiplayer, accounts, database, large maps or complex NPC pathfinding.
Use a simple placeholder title background if needed. Focus on a clean foundation and language selection.

## Verification required

Run:
- dependency installation
- development server smoke test (if available)
- TypeScript typecheck
- production build

Fix errors before reporting completion. Do not claim visual or runtime checks that were not actually performed.

## Final report format

Report:
1. Files/folders created or changed.
2. Architecture decisions.
3. Commands run and exact results.
4. How to run locally.
5. Screenshots or a short description of verified UI.
6. Known bugs/limitations.
7. Recommended next Phase 1 steps.

Stop after Phase 0. Wait for approval before implementing Phase 1.
