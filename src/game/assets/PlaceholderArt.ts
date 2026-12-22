import Phaser from 'phaser';
import type { CharacterId } from '../../data/locales';

const INK = '#2d221c';

function createCanvasTex(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, width, height);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw(ctx, width, height);
  ctx.restore();
  canvasTex.refresh();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillStrokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  lineWidth = 2.6,
  stroke = INK
): void {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawIllustratedCharacter(
  ctx: CanvasRenderingContext2D,
  id: CharacterId,
  frameOffsetY: number
): void {
  const cx = 46;
  const footY = 98;
  const bob = frameOffsetY;

  // Soft elliptical ground shadow (never bobs)
  ctx.save();
  ctx.fillStyle = 'rgba(45, 34, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, footY, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Backpack peeking behind Player
  if (id === 'player') {
    fillStrokeRoundRect(ctx, cx - 22, 46 + bob, 44, 28, 9, '#394b59', 2.6);
    fillStrokeRoundRect(ctx, cx - 15, 58 + bob, 30, 11, 5, '#4b6273', 2);
  }

  // Legs & Footwear
  const pantsColor =
    id === 'player'
      ? '#3d4c5c'
      : id === 'gamer'
        ? '#333646'
        : id === 'loverboy'
          ? '#35495e'
          : '#595047';

  const shoeColor =
    id === 'player'
      ? '#f5ead6'
      : id === 'gamer'
        ? '#4de1c1'
        : id === 'loverboy'
          ? '#fff6e8'
          : '#c97a3a';

  // Left & Right Legs
  fillStrokeRoundRect(ctx, cx - 13, 74 + bob * 0.4, 11, 18, 4.5, pantsColor, 2.4);
  fillStrokeRoundRect(ctx, cx + 2, 74 + bob * 0.4, 11, 18, 4.5, pantsColor, 2.4);

  // Shoes / Chappals
  fillStrokeRoundRect(ctx, cx - 15, 89, 13, 8, 4, shoeColor, 2.2);
  fillStrokeRoundRect(ctx, cx + 2, 89, 13, 8, 4, shoeColor, 2.2);

  // Torso / Outfit
  const shirtColor =
    id === 'player'
      ? '#2e8695'
      : id === 'gamer'
        ? '#7a52b8'
        : id === 'loverboy'
          ? '#d95d54'
          : '#e59a38';

  const torsoY = 44 + bob;
  fillStrokeRoundRect(ctx, cx - 19, torsoY, 38, 34, 12, shirtColor, 2.8);

  // Outfit details
  if (id === 'player') {
    // Hoodie pocket + drawstrings + backpack straps
    fillStrokeRoundRect(ctx, cx - 11, torsoY + 19, 22, 10, 4, '#246d7a', 1.8);
    ctx.strokeStyle = '#f4c95d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 5, torsoY + 6);
    ctx.lineTo(cx - 5, torsoY + 16);
    ctx.moveTo(cx + 5, torsoY + 6);
    ctx.lineTo(cx + 5, torsoY + 16);
    ctx.stroke();

    // Backpack shoulder straps
    ctx.strokeStyle = '#2d221c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 12, torsoY + 2);
    ctx.lineTo(cx - 14, torsoY + 24);
    ctx.moveTo(cx + 12, torsoY + 2);
    ctx.lineTo(cx + 14, torsoY + 24);
    ctx.stroke();
  } else if (id === 'gamer') {
    // Oversized graphic hoodie emblem
    fillStrokeRoundRect(ctx, cx - 10, torsoY + 10, 20, 12, 4, '#5a3891', 1.8);
    ctx.fillStyle = '#4de1c1';
    ctx.fillRect(cx - 5, torsoY + 14, 10, 4);
  } else if (id === 'loverboy') {
    // Open casual collar & inner cream tee
    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.moveTo(cx - 7, torsoY);
    ctx.lineTo(cx + 7, torsoY);
    ctx.lineTo(cx, torsoY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Shirt buttons
    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.arc(cx, torsoY + 21, 1.8, 0, Math.PI * 2);
    ctx.arc(cx, torsoY + 28, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'vibeManager') {
    // Relaxed kurta-style placket & warm cream trim
    ctx.fillStyle = '#fff3d1';
    fillStrokeRoundRect(ctx, cx - 4, torsoY + 2, 8, 15, 3, '#fff3d1', 1.8);
    ctx.strokeStyle = '#c47920';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 17, torsoY + 28);
    ctx.lineTo(cx + 17, torsoY + 28);
    ctx.stroke();
  }

  // Arms & Signature Props
  const skin =
    id === 'player'
      ? '#d89b6c'
      : id === 'gamer'
        ? '#d19162'
        : id === 'loverboy'
          ? '#df9f71'
          : '#c9885b';

  if (id === 'player') {
    // Relaxed arms at sides
    fillStrokeRoundRect(ctx, cx - 25, torsoY + 5, 8, 22, 4, shirtColor, 2.4);
    fillStrokeRoundRect(ctx, cx + 17, torsoY + 5, 8, 22, 4, shirtColor, 2.4);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(cx - 21, torsoY + 28, 4.2, 0, Math.PI * 2);
    ctx.arc(cx + 21, torsoY + 28, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  } else if (id === 'gamer') {
    // Both arms angled inward holding gaming phone/handheld
    fillStrokeRoundRect(ctx, cx - 25, torsoY + 8, 10, 17, 5, shirtColor, 2.4);
    fillStrokeRoundRect(ctx, cx + 15, torsoY + 8, 10, 17, 5, shirtColor, 2.4);
    // Horizontal gaming phone in front
    fillStrokeRoundRect(ctx, cx - 12, torsoY + 20, 24, 13, 3.5, '#252a34', 2.2);
    ctx.fillStyle = '#6cf0d6';
    ctx.fillRect(cx - 9, torsoY + 22.5, 18, 8);
    // Hands gripping sides
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(cx - 12, torsoY + 26, 4.2, 0, Math.PI * 2);
    ctx.arc(cx + 12, torsoY + 26, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  } else if (id === 'loverboy') {
    // Left arm relaxed, right arm raised holding phone near ear
    fillStrokeRoundRect(ctx, cx - 25, torsoY + 6, 8, 21, 4, shirtColor, 2.4);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(cx - 21, torsoY + 28, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Raised arm holding phone
    ctx.save();
    ctx.translate(cx + 19, torsoY + 12);
    ctx.rotate(-0.42);
    fillStrokeRoundRect(ctx, -4, -18, 8, 20, 4, shirtColor, 2.4);
    fillStrokeRoundRect(ctx, -2, -28, 8, 13, 2.5, '#2c3e50', 2);
    ctx.fillStyle = '#89e0ff';
    ctx.fillRect(0, -26, 4, 8);
    ctx.restore();
  } else if (id === 'vibeManager') {
    // Left arm chill, right arm holding steaming cutting chai glass
    fillStrokeRoundRect(ctx, cx - 25, torsoY + 6, 8, 21, 4, shirtColor, 2.4);
    fillStrokeRoundRect(ctx, cx + 17, torsoY + 6, 9, 19, 4, shirtColor, 2.4);
    // Cutting chai glass
    fillStrokeRoundRect(ctx, cx + 21, torsoY + 13, 11, 14, 3, '#c97b38', 2.1);
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(cx + 23, torsoY + 14.5, 7, 3.5);
    // Tiny steam wisps
    ctx.strokeStyle = 'rgba(255, 248, 235, 0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + 25, torsoY + 10);
    ctx.quadraticCurveTo(cx + 22, torsoY + 5, cx + 26, torsoY + 1 + bob * 0.8);
    ctx.moveTo(cx + 29, torsoY + 11);
    ctx.quadraticCurveTo(cx + 32, torsoY + 6, cx + 29, torsoY + 2 + bob * 0.8);
    ctx.stroke();
  }

  // Head
  const headY = 27 + bob;
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(cx, headY, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Subtle rosy cheeks
  ctx.fillStyle = 'rgba(217, 93, 76, 0.22)';
  ctx.beginPath();
  ctx.arc(cx - 9, headY + 4, 3.2, 0, Math.PI * 2);
  ctx.arc(cx + 9, headY + 4, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Hairstyles (distinct silhouettes per character)
  ctx.fillStyle = '#261b16';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;

  if (id === 'player') {
    // Neat slightly messy academic hair with side part
    ctx.beginPath();
    ctx.arc(cx, headY - 3, 17.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(cx + 8, headY - 6, cx - 2, headY - 10);
    ctx.quadraticCurveTo(cx - 12, headY - 6, cx - 17, headY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'gamer') {
    // Tousled spiky bangs + cyan over-ear headphones
    ctx.beginPath();
    ctx.moveTo(cx - 17, headY - 2);
    ctx.quadraticCurveTo(cx - 18, headY - 20, cx - 4, headY - 21);
    ctx.lineTo(cx + 1, headY - 25);
    ctx.lineTo(cx + 7, headY - 20);
    ctx.quadraticCurveTo(cx + 19, headY - 18, cx + 17, headY - 2);
    ctx.lineTo(cx + 9, headY - 9);
    ctx.lineTo(cx + 2, headY - 5);
    ctx.lineTo(cx - 5, headY - 10);
    ctx.lineTo(cx - 12, headY - 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Headphones headband + earcups
    ctx.strokeStyle = '#4de1c1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, headY - 2, 19, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    fillStrokeRoundRect(ctx, cx - 22, headY - 6, 7, 13, 3.5, '#4de1c1', 2.2);
    fillStrokeRoundRect(ctx, cx + 15, headY - 6, 7, 13, 3.5, '#4de1c1', 2.2);
  } else if (id === 'loverboy') {
    // Styled voluminous wavy quiff
    ctx.beginPath();
    ctx.moveTo(cx - 17, headY - 1);
    ctx.bezierCurveTo(cx - 21, headY - 22, cx + 2, headY - 28, cx + 15, headY - 19);
    ctx.bezierCurveTo(cx + 22, headY - 14, cx + 19, headY - 3, cx + 16, headY - 1);
    ctx.quadraticCurveTo(cx + 6, headY - 11, cx - 5, headY - 9);
    ctx.quadraticCurveTo(cx - 13, headY - 8, cx - 17, headY - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'vibeManager') {
    // Relaxed fluffy curly hair puff
    const puffs = [
      [-13, -10, 7.5],
      [-5, -16, 8.5],
      [5, -16, 8.5],
      [13, -10, 7.5],
      [0, -13, 9]
    ];
    ctx.fillStyle = '#2b1e18';
    for (const [px, py, pr] of puffs) {
      ctx.beginPath();
      ctx.arc(cx + px, headY + py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Facial expressions
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  if (id === 'player') {
    // Eyes + round glasses + determined slight smile
    ctx.beginPath();
    ctx.arc(cx - 6, headY + 1, 2.1, 0, Math.PI * 2);
    ctx.arc(cx + 6, headY + 1, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(cx - 6, headY + 1, 5.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 6, headY + 1, 5.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 1, headY + 1);
    ctx.lineTo(cx + 1, headY + 1);
    ctx.stroke();
    // Mouth
    ctx.beginPath();
    ctx.arc(cx, headY + 7.5, 3.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else if (id === 'gamer') {
    // Focused eyes looking slightly down at phone + smirk
    ctx.beginPath();
    ctx.arc(cx - 5.5, headY + 2, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + 5.5, headY + 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 9, headY - 2.5);
    ctx.lineTo(cx - 3, headY - 1.5);
    ctx.moveTo(cx + 9, headY - 2.5);
    ctx.lineTo(cx + 3, headY - 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 3.5, headY + 8.5);
    ctx.quadraticCurveTo(cx + 1, headY + 10.5, cx + 5, headY + 7.5);
    ctx.stroke();
  } else if (id === 'loverboy') {
    // Cheerful eyes + charming wide smile
    ctx.beginPath();
    ctx.arc(cx - 5.5, headY + 1, 2.1, 0, Math.PI * 2);
    ctx.arc(cx + 5.5, headY + 1, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, headY + 6.5, 4.8, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else if (id === 'vibeManager') {
    // Happy relaxed crescent eyes + warm grin
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx - 6, headY + 2, 3.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 6, headY + 2, 3.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, headY + 7, 4.4, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
}

function generateBedTexture(
  scene: Phaser.Scene,
  key: string,
  sheetColor: string,
  stripeColor: string,
  blanketColor: string,
  pillowColor: string,
  clutterKind: 'hoodie' | 'books'
): void {
  createCanvasTex(scene, key, 224, 164, (ctx) => {
    // Contact shadow
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    roundRectPath(ctx, 10, 14, 208, 144, 14);
    ctx.fill();

    // Wooden/iron hostel bed frame
    fillStrokeRoundRect(ctx, 6, 8, 206, 142, 11, '#8c5a3a', 3.2);
    // Headboard bar on left
    fillStrokeRoundRect(ctx, 6, 8, 18, 142, 7, '#6d442b', 2.8);

    // Mattress with patterned bedsheet
    fillStrokeRoundRect(ctx, 20, 16, 184, 126, 8, sheetColor, 2.4);

    // Subtle checked/striped bedsheet pattern
    ctx.save();
    roundRectPath(ctx, 20, 16, 184, 126, 8);
    ctx.clip();
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 2;
    for (let sx = 32; sx < 204; sx += 22) {
      ctx.beginPath();
      ctx.moveTo(sx, 16);
      ctx.lineTo(sx, 142);
      ctx.stroke();
    }
    for (let sy = 30; sy < 142; sy += 22) {
      ctx.beginPath();
      ctx.moveTo(20, sy);
      ctx.lineTo(204, sy);
      ctx.stroke();
    }
    ctx.restore();

    // Slightly skewed cozy pillow
    ctx.save();
    ctx.translate(45, 76);
    ctx.rotate(-0.07);
    fillStrokeRoundRect(ctx, -18, -38, 38, 76, 12, pillowColor, 2.4);
    // Pillow crease
    ctx.strokeStyle = 'rgba(45, 34, 28, 0.25)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.quadraticCurveTo(4, 0, -3, 22);
    ctx.stroke();
    ctx.restore();

    // Rumpled blanket / razai tossed casually across the bed
    ctx.beginPath();
    ctx.moveTo(78, 22);
    ctx.quadraticCurveTo(106, 52, 74, 88);
    ctx.quadraticCurveTo(96, 118, 82, 141);
    ctx.lineTo(198, 141);
    ctx.quadraticCurveTo(205, 138, 204, 128);
    ctx.lineTo(202, 26);
    ctx.quadraticCurveTo(201, 16, 190, 18);
    ctx.closePath();
    ctx.fillStyle = blanketColor;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Extra casual blanket folds & second tilted pillow on Bed 1
    ctx.strokeStyle = 'rgba(45, 34, 28, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(102, 34);
    ctx.quadraticCurveTo(138, 48, 182, 30);
    ctx.moveTo(96, 76);
    ctx.quadraticCurveTo(140, 64, 188, 84);
    ctx.moveTo(110, 118);
    ctx.quadraticCurveTo(152, 108, 190, 126);
    ctx.stroke();

    if (clutterKind === 'hoodie') {
      // Second smaller cushion tossed near headboard
      ctx.save();
      ctx.translate(64, 118);
      ctx.rotate(0.32);
      fillStrokeRoundRect(ctx, -14, -14, 28, 28, 7, '#e8955a', 2);
      ctx.restore();
    }

    // Lived-in clutter on bed
    if (clutterKind === 'hoodie') {
      // Tossed coral hoodie / tee on corner
      ctx.save();
      ctx.translate(154, 52);
      ctx.rotate(0.28);
      fillStrokeRoundRect(ctx, -20, -14, 40, 28, 10, '#d96b59', 2.2);
      fillStrokeRoundRect(ctx, -26, -6, 12, 16, 5, '#c45947', 2);
      ctx.restore();
      // Charging phone next to pillow
      fillStrokeRoundRect(ctx, 56, 24, 12, 20, 3, '#2b333d', 2);
      ctx.fillStyle = '#7ce0ff';
      ctx.fillRect(58, 27, 8, 13);
    } else {
      // Open textbook + pen on blanket
      ctx.save();
      ctx.translate(148, 66);
      ctx.rotate(-0.14);
      fillStrokeRoundRect(ctx, -24, -18, 48, 36, 4, '#fff9ec', 2.2);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.strokeStyle = '#8b7a6c';
      ctx.lineWidth = 1.4;
      for (let ly = -10; ly <= 10; ly += 6) {
        ctx.beginPath();
        ctx.moveTo(-18, ly);
        ctx.lineTo(-5, ly);
        ctx.moveTo(5, ly);
        ctx.lineTo(18, ly);
        ctx.stroke();
      }
      ctx.restore();
      // Small yellow highlighter
      ctx.save();
      ctx.translate(114, 112);
      ctx.rotate(0.45);
      fillStrokeRoundRect(ctx, -12, -3, 24, 6, 2, '#f6cf6f', 1.6);
      ctx.restore();
    }
  });
}

function generateDeskTexture(scene: Phaser.Scene): void {
  createCanvasTex(scene, 'prop_desk', 336, 134, (ctx) => {
    // Contact shadow
    ctx.fillStyle = 'rgba(45, 34, 28, 0.22)';
    roundRectPath(ctx, 10, 16, 318, 104, 12);
    ctx.fill();

    // Desk chair seat peeking from bottom center
    ctx.fillStyle = 'rgba(45, 34, 28, 0.16)';
    ctx.beginPath();
    ctx.ellipse(168, 114, 28, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    fillStrokeRoundRect(ctx, 142, 86, 52, 34, 14, '#47596b', 2.6);
    fillStrokeRoundRect(ctx, 148, 108, 40, 11, 5, '#354454', 2.2);

    // Warm wooden study desk top
    fillStrokeRoundRect(ctx, 8, 8, 320, 96, 10, '#bd7f4c', 3.2);
    // Subtle wood grain & drawer lip
    ctx.fillStyle = '#a36839';
    ctx.fillRect(10, 92, 316, 10);
    ctx.strokeStyle = 'rgba(45, 34, 28, 0.18)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(22, 30);
    ctx.lineTo(120, 30);
    ctx.moveTo(220, 74);
    ctx.lineTo(312, 74);
    ctx.stroke();

    // Stacked engineering textbooks (left)
    fillStrokeRoundRect(ctx, 20, 18, 54, 42, 4, '#3d6e80', 2.2);
    ctx.save();
    ctx.translate(48, 42);
    ctx.rotate(0.1);
    fillStrokeRoundRect(ctx, -26, -18, 52, 36, 4, '#d96b52', 2.2);
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(-18, -10, 32, 6);
    ctx.restore();

    // Spiral notebook + sticky notes
    fillStrokeRoundRect(ctx, 24, 62, 58, 30, 4, '#fff8eb', 2.1);
    ctx.strokeStyle = '#998777';
    ctx.lineWidth = 1.3;
    for (let ly = 70; ly <= 84; ly += 6) {
      ctx.beginPath();
      ctx.moveTo(32, ly);
      ctx.lineTo(72, ly);
      ctx.stroke();
    }
    fillStrokeRoundRect(ctx, 92, 20, 20, 20, 2, '#f9d96c', 1.7);
    fillStrokeRoundRect(ctx, 98, 30, 18, 18, 2, '#ffb4a2', 1.7);

    // Open Laptop (center) with warm screen glow
    const glow = ctx.createRadialGradient(168, 44, 6, 168, 48, 62);
    glow.addColorStop(0, 'rgba(136, 224, 239, 0.42)');
    glow.addColorStop(1, 'rgba(136, 224, 239, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(108, 6, 120, 88);

    // Laptop screen & keyboard base
    fillStrokeRoundRect(ctx, 124, 16, 88, 36, 6, '#303945', 2.5);
    fillStrokeRoundRect(ctx, 130, 20, 76, 27, 3, '#88e0ef', 1.6);
    // Tiny code/slide lines on screen
    ctx.fillStyle = '#2a7b88';
    ctx.fillRect(136, 25, 28, 4);
    ctx.fillStyle = '#fff8eb';
    ctx.fillRect(136, 32, 46, 3);
    ctx.fillRect(136, 38, 36, 3);

    // Keyboard deck
    fillStrokeRoundRect(ctx, 120, 52, 96, 34, 5, '#475261', 2.5);
    ctx.fillStyle = '#2c343f';
    ctx.fillRect(128, 57, 80, 16);
    ctx.fillStyle = '#606d7d';
    ctx.fillRect(156, 76, 24, 7);

    // Laptop charger wire trailing off left-back
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(124, 34);
    ctx.bezierCurveTo(108, 34, 114, 12, 92, 10);
    ctx.stroke();

    // Pen stand, steel bottle, plastic bottle & cutting chai mug (right)
    // Pen cup
    ctx.fillStyle = '#e6a832';
    ctx.beginPath();
    ctx.arc(242, 28, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Pens sticking out
    ctx.strokeStyle = '#2e8695';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(238, 28);
    ctx.lineTo(232, 16);
    ctx.stroke();
    ctx.strokeStyle = '#d95d4c';
    ctx.beginPath();
    ctx.moveTo(245, 26);
    ctx.lineTo(251, 15);
    ctx.stroke();

    // Steel water bottle
    ctx.fillStyle = '#c9d6df';
    ctx.beginPath();
    ctx.arc(278, 30, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = '#8fa3b0';
    ctx.beginPath();
    ctx.arc(278, 30, 5, 0, Math.PI * 2);
    ctx.fill();

    // Plastic Bisleri-style water bottle
    ctx.fillStyle = '#a9e1f5';
    ctx.beginPath();
    ctx.arc(306, 44, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d8a68';
    ctx.beginPath();
    ctx.arc(306, 44, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Chai mug on coaster + snack packet corner
    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.arc(254, 72, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = '#b96d32';
    ctx.beginPath();
    ctx.arc(254, 72, 8, 0, Math.PI * 2);
    ctx.fill();

    // Crinkled snack wrapper on right edge
    ctx.save();
    ctx.translate(296, 76);
    ctx.rotate(-0.2);
    fillStrokeRoundRect(ctx, -16, -11, 32, 22, 4, '#e87a38', 2);
    ctx.fillStyle = '#ffe680';
    ctx.fillRect(-10, -4, 20, 8);
    ctx.restore();
  });
}

function generateCupboardTexture(scene: Phaser.Scene): void {
  createCanvasTex(scene, 'prop_cupboard', 106, 212, (ctx) => {
    // Ground shadow
    ctx.fillStyle = 'rgba(45, 34, 28, 0.22)';
    roundRectPath(ctx, 10, 20, 90, 186, 10);
    ctx.fill();

    // Classic Indian hostel steel almirah
    fillStrokeRoundRect(ctx, 8, 10, 86, 190, 9, '#7f93a1', 3.2);
    // Top bevel
    fillStrokeRoundRect(ctx, 12, 14, 78, 22, 5, '#9ab0bf', 2);

    // Double door seam & handles
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(8, 106);
    ctx.lineTo(94, 106);
    ctx.stroke();
    // Little locker handles & padlock
    fillStrokeRoundRect(ctx, 16, 86, 8, 14, 3, '#394650', 1.8);
    fillStrokeRoundRect(ctx, 16, 114, 8, 14, 3, '#394650', 1.8);
    fillStrokeRoundRect(ctx, 15, 101, 10, 10, 2, '#e6a832', 1.8);

    // Stickers / magnets on almirah
    fillStrokeRoundRect(ctx, 48, 52, 24, 16, 3, '#f6cf6f', 1.6);
    fillStrokeRoundRect(ctx, 56, 140, 20, 20, 10, '#d95d4c', 1.6);

    // Books + folded towel sitting on top of the cupboard
    fillStrokeRoundRect(ctx, 22, 4, 42, 14, 3, '#4c7c8c', 2);
    fillStrokeRoundRect(ctx, 30, 0, 34, 10, 3, '#e09132', 2);
  });
}

function generateLaundryTexture(scene: Phaser.Scene): void {
  createCanvasTex(scene, 'prop_laundry', 88, 88, (ctx) => {
    // Shadow
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    ctx.beginPath();
    ctx.ellipse(44, 52, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Woven basket rim
    ctx.fillStyle = '#cf9159';
    ctx.beginPath();
    ctx.arc(44, 44, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Overflowing colorful hostel clothes
    const clothes: Array<[number, number, number, string]> = [
      [34, 38, 14, '#d95d54'],
      [54, 40, 13, '#3d7c8a'],
      [44, 52, 14, '#f4c95d'],
      [42, 30, 11, '#fff3d6']
    ];
    for (const [x, y, r, color] of clothes) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  });
}

function generateDustbinTexture(scene: Phaser.Scene): void {
  createCanvasTex(scene, 'prop_dustbin', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    ctx.beginPath();
    ctx.ellipse(26, 30, 18, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#536270';
    ctx.beginPath();
    ctx.arc(26, 26, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.fillStyle = '#3b4652';
    ctx.beginPath();
    ctx.arc(26, 26, 12, 0, Math.PI * 2);
    ctx.fill();

    // Crumpled paper balls inside
    ctx.fillStyle = '#fff8eb';
    ctx.beginPath();
    ctx.arc(23, 24, 5.5, 0, Math.PI * 2);
    ctx.arc(30, 28, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  });
}

function generateBackpackTexture(scene: Phaser.Scene, key: string, mainColor: string, pocketColor: string): void {
  createCanvasTex(scene, key, 54, 62, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    ctx.beginPath();
    ctx.ellipse(27, 46, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Top handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(27, 14, 7, Math.PI, 0);
    ctx.stroke();

    // Bag body
    fillStrokeRoundRect(ctx, 10, 14, 34, 38, 11, mainColor, 2.6);
    // Front pocket + zip line
    fillStrokeRoundRect(ctx, 15, 30, 24, 17, 6, pocketColor, 2.1);
    ctx.strokeStyle = '#f4c95d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 35);
    ctx.lineTo(36, 35);
    ctx.stroke();
  });
}

function generateGamingSetupTexture(scene: Phaser.Scene): void {
  createCanvasTex(scene, 'prop_gaming_setup', 112, 152, (ctx) => {
    // Subtle RGB ambient glow under desk
    const rgbGlow = ctx.createRadialGradient(54, 76, 8, 54, 76, 56);
    rgbGlow.addColorStop(0, 'rgba(138, 86, 232, 0.36)');
    rgbGlow.addColorStop(0.55, 'rgba(77, 225, 193, 0.22)');
    rgbGlow.addColorStop(1, 'rgba(77, 225, 193, 0)');
    ctx.fillStyle = rgbGlow;
    ctx.fillRect(0, 0, 112, 152);

    // Ground shadow
    ctx.fillStyle = 'rgba(45, 34, 28, 0.24)';
    roundRectPath(ctx, 14, 18, 86, 122, 10);
    ctx.fill();

    // Compact hostel side table for gaming corner
    fillStrokeRoundRect(ctx, 12, 14, 84, 120, 9, '#4c3b36', 3);

    // Subtle RGB LED strip along right desk edge
    const ledGrad = ctx.createLinearGradient(0, 18, 0, 130);
    ledGrad.addColorStop(0, '#a06bff');
    ledGrad.addColorStop(0.5, '#4de1c1');
    ledGrad.addColorStop(1, '#ff6b9d');
    ctx.fillStyle = ledGrad;
    ctx.fillRect(90, 20, 4, 108);

    // Desk mat
    fillStrokeRoundRect(ctx, 20, 26, 64, 76, 6, '#272433', 2);

    // Gaming laptop angled on mat
    fillStrokeRoundRect(ctx, 24, 34, 34, 52, 5, '#333b4d', 2.2);
    fillStrokeRoundRect(ctx, 28, 38, 22, 44, 3, '#5bf0d2', 1.5);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(32, 44, 14, 14);
    ctx.fillStyle = '#ff7eb3';
    ctx.fillRect(32, 62, 10, 10);

    // Game controller resting beside laptop
    fillStrokeRoundRect(ctx, 62, 52, 20, 28, 7, '#3f4659', 2);
    ctx.fillStyle = '#4de1c1';
    ctx.beginPath();
    ctx.arc(69, 60, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6b9d';
    ctx.beginPath();
    ctx.arc(75, 70, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Extra headphones resting on top corner
    ctx.strokeStyle = '#a06bff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(68, 34, 10, Math.PI, 0);
    ctx.stroke();
    fillStrokeRoundRect(ctx, 56, 32, 6, 10, 3, '#4de1c1', 1.6);
    fillStrokeRoundRect(ctx, 74, 32, 6, 10, 3, '#4de1c1', 1.6);

    // Soda / energy drink can at bottom corner
    ctx.fillStyle = '#4de1c1';
    ctx.beginPath();
    ctx.arc(34, 116, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  });
}

function generateBeanbagTexture(scene: Phaser.Scene): void {
  createCanvasTex(scene, 'prop_beanbag', 86, 82, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.22)';
    ctx.beginPath();
    ctx.ellipse(43, 52, 36, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Slouchy cozy mustard-terracotta beanbag
    ctx.fillStyle = '#d97843';
    ctx.beginPath();
    ctx.moveTo(12, 46);
    ctx.bezierCurveTo(10, 16, 32, 10, 46, 12);
    ctx.bezierCurveTo(68, 12, 78, 26, 75, 48);
    ctx.bezierCurveTo(73, 68, 54, 72, 38, 71);
    ctx.bezierCurveTo(20, 70, 12, 62, 12, 46);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Beanbag stitching & soft inner dent
    ctx.strokeStyle = 'rgba(45, 34, 28, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, 14);
    ctx.quadraticCurveTo(40, 42, 46, 68);
    ctx.moveTo(20, 44);
    ctx.quadraticCurveTo(44, 36, 68, 46);
    ctx.stroke();
  });
}

function generateSpeakerCrateTexture(scene: Phaser.Scene): void {
  createCanvasTex(scene, 'prop_speaker_crate', 74, 62, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    roundRectPath(ctx, 10, 14, 56, 42, 8);
    ctx.fill();

    // Low wooden hostel crate / side stool
    fillStrokeRoundRect(ctx, 8, 10, 56, 42, 7, '#a86e42', 2.6);

    // Compact Bluetooth speaker
    fillStrokeRoundRect(ctx, 14, 18, 24, 14, 5, '#2b323d', 2.1);
    ctx.fillStyle = '#e6a832';
    ctx.beginPath();
    ctx.arc(21, 25, 3.2, 0, Math.PI * 2);
    ctx.arc(31, 25, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Smartphone resting next to speaker (interactable phone cue)
    fillStrokeRoundRect(ctx, 43, 18, 14, 24, 3, '#252c36', 2);
    ctx.fillStyle = '#8be4ff';
    ctx.fillRect(45.5, 21, 9, 17);
  });
}

export function generatePlaceholderTextures(scene: Phaser.Scene): void {
  const charIds: CharacterId[] = ['player', 'gamer', 'loverboy', 'vibeManager'];
  for (const id of charIds) {
    const baseKey =
      id === 'player'
        ? 'char_player'
        : id === 'gamer'
          ? 'char_gamer'
          : id === 'loverboy'
            ? 'char_loverboy'
            : 'char_vibe';

    // Frame 0 (neutral) and Frame 1 (subtle idle/breath shift)
    createCanvasTex(scene, baseKey, 92, 108, (ctx) => {
      drawIllustratedCharacter(ctx, id, 0);
    });
    createCanvasTex(scene, `${baseKey}_idle`, 92, 108, (ctx) => {
      drawIllustratedCharacter(ctx, id, -2.2);
    });
  }

  // Illustrated furniture props for proper Y-sorting
  generateBedTexture(scene, 'prop_bed_1', '#f3ead8', 'rgba(75, 127, 140, 0.25)', '#4a7f8c', '#f6cf6f', 'hoodie');
  generateBedTexture(scene, 'prop_bed_2', '#f7edd9', 'rgba(107, 142, 90, 0.24)', '#6a8d59', '#ffe1a8', 'books');
  generateDeskTexture(scene);
  generateCupboardTexture(scene);
  generateLaundryTexture(scene);
  generateDustbinTexture(scene);
  generateBackpackTexture(scene, 'prop_bag_1', '#3b5b6b', '#2c4654');
  generateBackpackTexture(scene, 'prop_bag_2', '#8c4b47', '#6e3734');
  generateGamingSetupTexture(scene);
  generateBeanbagTexture(scene);
  generateSpeakerCrateTexture(scene);

  // Subtle floor ceiling-fan shadow (cast on floor, never obscures player!)
  createCanvasTex(scene, 'prop_fan_shadow', 240, 240, (ctx) => {
    const cx = 120;
    const cy = 120;
    ctx.fillStyle = 'rgba(45, 34, 28, 0.9)';
    for (let i = 0; i < 3; i += 1) {
      const angle = (i * 120 * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx + Math.cos(angle) * 58, cy + Math.sin(angle) * 58);
      ctx.rotate(angle);
      roundRectPath(ctx, -48, -11, 96, 22, 10);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  });

  // Clean golden interaction ring
  createCanvasTex(scene, 'prop_interact_ring', 96, 56, (ctx) => {
    ctx.strokeStyle = 'rgba(230, 168, 50, 0.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(48, 28, 38, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 248, 235, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(48, 28, 31, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
}
