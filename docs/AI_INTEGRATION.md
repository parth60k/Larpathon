# AI Integration Plan

## 1. Purpose

AI provides contextual writing and variation. It is not the game engine.

MVP AI features:
1. Language-aware teammate dialogue variation.
2. Approved random-event narration variation.
3. Chai/terrace conversation variation.
4. Optional personalised end-of-run recap.

## 2. Language behaviour

Supported values:
- `hinglish` (default)
- `en`

Every request includes the selected language. The model must respond only in that language:
- Hinglish: natural Roman-script Hindi-English, casual Indian college speech.
- English: natural casual English, preserving the same character voice.

Never mix in Devanagari unless explicitly added as a future option. Do not translate slang literally. The game has authored fallback lines in both languages.

## 3. Context passed to AI

Only send the minimum useful context:
- Approved scene/conversation ID.
- Location and approximate in-game time.
- Speaker ID and personality description.
- Current mood/availability labels.
- A few recent event IDs/callback flags.
- Project progress band (low/medium/high), not every raw stat.
- Selected language.
- Approved choice labels or topic.

Do not send personal data. No real names, account details or user identifiers are required.

## 4. Output schema

```ts
interface DialogueResponse {
  speakerId: "gamer" | "loverboy" | "vibeManager";
  line: string;
  mood: "happy" | "neutral" | "irritated" | "thoughtful" | "playful";
  choiceSetId?: string;
}
```

`choiceSetId` must refer to a local, pre-authored choice set. AI does not author effect values.

## 5. Prompt rules

System prompt should enforce:
- Stay in the selected language.
- Respect the character voice and current scene.
- Keep dialogue short (usually one or two sentences).
- Be funny/relatable, not mean-spirited.
- Use recent callbacks only when supplied.
- Do not invent new characters, locations, tasks or mechanics.
- Do not output stat changes, task progress, grades, deadlines or commands.
- Return valid JSON matching the schema only.

## 6. Safety and reliability

- API key exists only on the server.
- Validate request fields and response schema.
- Limit input/output length.
- Add request timeout and rate limiting.
- Render generated text as plain text, never HTML.
- Use curated fallback content on any error.
- Cache by language + conversation ID + relevant context bucket where practical.
- AI calls should be optional and should not block player movement or core game flow.

## 7. Fallback strategy

Each event/conversation has at least one authored Hinglish line and one authored English line. If AI is unavailable, use the appropriate authored line and continue immediately.

## 8. Definition of done

- Both language modes produce the correct language.
- Malformed output is rejected safely.
- AI failure returns a fallback line.
- AI cannot alter game state.
- No secret key is exposed in the browser bundle.
