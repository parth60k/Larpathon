# Asset Manifest

All entries begin as placeholders. Final artwork must follow `docs/ART_DIRECTION.md`.

In Phase 1, procedural illustrated 2D placeholder textures are generated at runtime in `src/game/assets/PlaceholderArt.ts` and `src/game/scenes/HostelScene.ts` so the visual prototype is self-contained with zero unattributed external images.

| Asset ID | Suggested filename | Use | Dimensions / Format | Transparent | Source | Status |
|---|---|---|---|---|---|---|
| bg_hostel | `backgrounds/hostel-room.png` | Main top-down hostel scene | 1280×740 (procedural canvas) | No | Procedural placeholder (`HostelScene.ts`) | Placeholder |
| bg_mess | `backgrounds/mess.png` | Mess scene (Phase 3) | 1280×740 (procedural canvas + Canvas2D props) | No | Procedural placeholder (`MessScene.ts`, `LocationArt.ts`) | Placeholder |
| bg_chai | `backgrounds/chai-tapri.png` | Chai tapri scene (Phase 3) | 1280×740 (procedural canvas + Canvas2D props) | No | Procedural placeholder (`ChaiScene.ts`, `LocationArt.ts`) | Placeholder |
| bg_terrace | `backgrounds/terrace-sunset.png` | Terrace scene (Phase 3) | 1280×740 (procedural canvas + Canvas2D props) | No | Procedural placeholder (`TerraceScene.ts`, `LocationArt.ts`) | Placeholder |
| bg_classroom | `backgrounds/classroom.png` | Ending scene (Phase 5) | TBD | No | Planned | Placeholder |
| char_player | `characters/academic-weapon.png` | Playable protagonist sprite (2-frame idle) | 92×108 (Canvas2D texture) | Yes | Procedural placeholder (`PlaceholderArt.ts`) | Placeholder |
| char_gamer | `characters/gamer.png` | Gamer NPC sprite (2-frame idle) | 92×108 (Canvas2D texture) | Yes | Procedural placeholder (`PlaceholderArt.ts`) | Placeholder |
| char_loverboy | `characters/loverboy.png` | Loverboy NPC sprite (2-frame idle) | 92×108 (Canvas2D texture) | Yes | Procedural placeholder (`PlaceholderArt.ts`) | Placeholder |
| char_vibe | `characters/vibe-manager.png` | Vibe Manager NPC sprite (2-frame idle) | 92×108 (Canvas2D texture) | Yes | Procedural placeholder (`PlaceholderArt.ts`) | Placeholder |
| prop_furniture | `props/` | Beds, study desk, almirah, dustbin, laundry, backpacks | Canvas2D textures | Yes | Procedural placeholder (`PlaceholderArt.ts`) | Placeholder |
| prop_fan_shadow | `effects/fan-shadow.png` | Subtle rotating ceiling fan floor shadow | 240×240 (Canvas2D texture) | Yes | Procedural placeholder (`PlaceholderArt.ts`) | Placeholder |
| prop_interact_ring | `effects/interact-ring.png` | Proximity interaction highlight ellipse | 96×56 (Canvas2D texture) | Yes | Procedural placeholder (`PlaceholderArt.ts`) | Placeholder |
| ui | `ui/` | Buttons, dialogue frames, icons | CSS/HTML DOM overlays | N/A | Original CSS (`src/styles/main.css`) | Active |
| audio | `audio/` | Ambience and sound effects (Phase 5) | TBD | N/A | Planned | Placeholder |

Record final dimensions, format, transparency, source and attribution here when final assets replace placeholders.
