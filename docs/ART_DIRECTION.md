# Art Direction

## 1. Locked visual direction

- **Style:** Illustrated 2D, hand-drawn/cartoon-inspired.
- **Camera:** Top-down.
- **Mood:** Warm, lived-in, slightly chaotic, sincere.
- **Setting:** Contemporary Indian engineering-college hostel/campus.
- **Avoid:** Generic Western dorms, sterile rooms, excessive UI boxes, pixel art, hyper-realistic 3D, overly glossy mobile-game art.

## 2. Cohesion rules

Create one visual reference sheet before generating the final asset set. Keep consistent:
- Line weight and outline style.
- Character proportions and face style.
- Lighting and shadow treatment.
- Palette and texture.
- Perspective and object scale.

All environments must use the same top-down camera/perspective. Characters must be sized consistently across scenes.

## 3. Environment requirements

### Hostel room
A believable, lived-in Indian hostel room, not a showroom:
- Two simple beds/mattresses, pillows and casually placed blankets.
- Study desk with laptop, books, notebooks, chargers, water bottle.
- Ceiling fan, tube light, window, notice/poster, backpack and laundry.
- Some clutter, but clear walkable floor space.
- Enough room for the player and three NPCs to move.
- No giant furniture blocking the play area.

### Mess
- Stainless-steel plates/thalis, serving counter, benches/tables, water dispenser.
- Indian hostel food cues.
- Warm fluorescent indoor lighting.
- Background can be a single illustrated plate/eating scene for the MVP.

### Chai tapri
- Small roadside/campus tea stall.
- Cutting chai glasses, kettle, counter, stools, benches.
- Evening ambience, warm lights, college students chatting.
- Keep space for a dialogue scene.

### Terrace
- Open rooftop with parapet, water tank and a few safe sitting spots.
- Sunset gradient, distant campus buildings, gentle breeze cues.
- Calm, warm and spacious.
- Do not depict unsafe climbing or sitting on an exposed edge.

### Classroom ending
- Projector/screen, teacher desk, classroom benches.
- Four-person group presentation composition.
- Grade sheet is UI-rendered, not baked into the background art.

## 4. Character design

Create four consistent characters:
- Player / Academic Weapon: student with backpack or casual college clothes; recognisable silhouette.
- Gamer: casual outfit, gaming-related prop/phone/headphones.
- Loverboy: phone often in hand; friendly, expressive.
- Vibe Manager: relaxed posture, chai glass or casual prop.

Avoid relying on stereotypes or sensitive identity markers. Character distinctions should come from clothes, posture, props and expression.

## 5. Asset production plan

1. Generate a style reference sheet.
2. Generate four environment backgrounds in matching style.
3. Generate character sprites with transparent backgrounds.
4. Generate directional walk cycles or simple 4-direction sprites.
5. Generate interaction/prop sprites.
6. Create UI and grade sheet in CSS/HTML.
7. Use lightweight scripted animation for mess and ending scenes.

Prefer layered backgrounds (floor, walls/furniture, props/foreground) if Antigravity can implement them cleanly. If not, use a single background with explicit collision zones and walkable areas.

## 6. Asset manifest

Maintain `public/assets/ASSET_MANIFEST.md` listing:
- Asset ID and filename.
- Scene/use.
- Dimensions and format.
- Whether transparent.
- Source (generated/created).
- Status (placeholder/final).
- Any licence/attribution requirement.

Do not silently use random internet images. Use generated/original assets or properly licensed assets and record attribution where needed.
