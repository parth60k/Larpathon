import Phaser from 'phaser';
import { CHARACTERS } from '../../data/characters';
import type { CharacterId } from '../../data/locales';

const INK = 0x2d221c;
const SKIN = 0xd99b6c;
const HAIR = 0x2a1f1a;

function drawCharacterTexture(scene: Phaser.Scene, id: CharacterId): void {
  const def = CHARACTERS[id];
  if (scene.textures.exists(def.textureKey)) return;

  const g = scene.add.graphics();
  const cx = 36;
  const cy = 36;

  // Soft ground shadow
  g.fillStyle(0x2d221c, 0.22);
  g.fillEllipse(cx, cy + 20, 44, 18);

  // Backpack for player (Academic Weapon)
  if (id === 'player') {
    g.fillStyle(0x3a4a58, 1);
    g.fillRoundedRect(cx - 19, cy - 2, 38, 20, 8);
    g.lineStyle(2.5, INK, 1);
    g.strokeRoundedRect(cx - 19, cy - 2, 38, 20, 8);
  }

  // Shoulders / torso (top-down cartoon capsule)
  g.fillStyle(def.shirtHex, 1);
  g.fillRoundedRect(cx - 21, cy - 4, 42, 26, 12);
  g.lineStyle(3, INK, 1);
  g.strokeRoundedRect(cx - 21, cy - 4, 42, 26, 12);

  // Accent collar / stripe
  g.fillStyle(def.accentHex, 1);
  g.fillRoundedRect(cx - 8, cy + 1, 16, 10, 4);

  // Head
  g.fillStyle(SKIN, 1);
  g.fillCircle(cx, cy - 6, 15);
  g.lineStyle(3, INK, 1);
  g.strokeCircle(cx, cy - 6, 15);

  // Hair cap
  g.fillStyle(HAIR, 1);
  g.beginPath();
  g.arc(cx, cy - 8, 14.5, Phaser.Math.DegToRad(190), Phaser.Math.DegToRad(350), false);
  g.closePath();
  g.fillPath();

  // Friendly eyes
  g.fillStyle(INK, 1);
  g.fillCircle(cx - 5, cy - 3, 2.1);
  g.fillCircle(cx + 5, cy - 3, 2.1);

  // Character-specific signature prop cues (placeholder art)
  if (id === 'player') {
    // Glasses frame
    g.lineStyle(1.8, INK, 1);
    g.strokeRect(cx - 9, cy - 6, 7, 5);
    g.strokeRect(cx + 2, cy - 6, 7, 5);
    g.lineBetween(cx - 2, cy - 4, cx + 2, cy - 4);
  } else if (id === 'gamer') {
    // Headphones band + earcups
    g.lineStyle(3, def.accentHex, 1);
    g.beginPath();
    g.arc(cx, cy - 8, 16.5, Phaser.Math.DegToRad(195), Phaser.Math.DegToRad(345), false);
    g.strokePath();
    g.fillStyle(def.accentHex, 1);
    g.fillRoundedRect(cx - 19, cy - 11, 6, 11, 3);
    g.fillRoundedRect(cx + 13, cy - 11, 6, 11, 3);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(cx - 19, cy - 11, 6, 11, 3);
    g.strokeRoundedRect(cx + 13, cy - 11, 6, 11, 3);
  } else if (id === 'loverboy') {
    // Phone held to side
    g.fillStyle(0x2c3e50, 1);
    g.fillRoundedRect(cx + 16, cy + 2, 9, 14, 2);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(cx + 16, cy + 2, 9, 14, 2);
    g.fillStyle(0x7fd8ff, 1);
    g.fillRect(cx + 18, cy + 4, 5, 9);
  } else if (id === 'vibeManager') {
    // Cutting chai glass in hand
    g.fillStyle(0xd48a42, 1);
    g.fillRoundedRect(cx + 16, cy + 4, 10, 12, 3);
    g.lineStyle(2, INK, 1);
    g.strokeRoundedRect(cx + 16, cy + 4, 10, 12, 3);
    g.fillStyle(0xfff5e4, 0.9);
    g.fillRect(cx + 18, cy + 5, 6, 3);
  }

  g.generateTexture(def.textureKey, 72, 72);
  g.destroy();
}

export function generatePlaceholderTextures(scene: Phaser.Scene): void {
  drawCharacterTexture(scene, 'player');
  drawCharacterTexture(scene, 'gamer');
  drawCharacterTexture(scene, 'loverboy');
  drawCharacterTexture(scene, 'vibeManager');

  if (!scene.textures.exists('prop_fan')) {
    const g = scene.add.graphics();
    const cx = 110;
    const cy = 110;
    g.fillStyle(0xe8d9be, 1);
    g.lineStyle(3, INK, 1);
    for (let i = 0; i < 3; i += 1) {
      const angle = Phaser.Math.DegToRad(i * 120);
      const bx = cx + Math.cos(angle) * 52;
      const by = cy + Math.sin(angle) * 52;
      g.save();
      g.translateCanvas(bx, by);
      g.rotateCanvas(angle);
      g.fillRoundedRect(-44, -10, 88, 20, 8);
      g.strokeRoundedRect(-44, -10, 88, 20, 8);
      g.restore();
    }
    g.fillStyle(0xc8b28e, 1);
    g.fillCircle(cx, cy, 16);
    g.strokeCircle(cx, cy, 16);
    g.generateTexture('prop_fan', 220, 220);
    g.destroy();
  }

  if (!scene.textures.exists('prop_interact_ring')) {
    const g = scene.add.graphics();
    g.lineStyle(4, 0xe6a832, 0.95);
    g.strokeCircle(44, 44, 34);
    g.lineStyle(2, 0xfff8eb, 0.9);
    g.strokeCircle(44, 44, 28);
    g.generateTexture('prop_interact_ring', 88, 88);
    g.destroy();
  }
}
