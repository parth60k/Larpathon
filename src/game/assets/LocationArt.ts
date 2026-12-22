import Phaser from 'phaser';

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

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  lw = 2.6,
  stroke = INK
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function generateLocationTextures(scene: Phaser.Scene): void {
  // ---- MESS ASSETS ----
  createCanvasTex(scene, 'prop_mess_counter', 440, 116, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    ctx.fillRect(12, 18, 418, 92);

    // Stainless-steel serving counter
    roundRect(ctx, 8, 10, 424, 92, 10, '#c6d4dc', 3.2);
    roundRect(ctx, 14, 16, 412, 74, 7, '#dce7ed', 2);

    // 4 steel food containers: Dal, Sabzi, Rice, Roti
    const trays: Array<[number, string, string]> = [
      [26, '#e6a832', '#f4c95d'], // Dal
      [122, '#c8603c', '#7fa858'], // Sabzi
      [218, '#fff9ee', '#efe5cf'], // Rice
      [314, '#d9a468', '#c68a4c'] // Roti stack
    ];
    for (const [tx, fill, inner] of trays) {
      roundRect(ctx, tx, 24, 84, 56, 7, '#99adb8', 2.4);
      roundRect(ctx, tx + 6, 30, 72, 44, 5, fill, 1.8);
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.arc(tx + 42, 52, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stack of steel thalis on far right
    ctx.fillStyle = '#b4c5cf';
    ctx.beginPath();
    ctx.arc(412, 52, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  });

  createCanvasTex(scene, 'prop_mess_table', 260, 134, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.18)';
    ctx.fillRect(14, 18, 234, 106);

    // Top & bottom benches
    roundRect(ctx, 20, 8, 220, 22, 6, '#9c6844', 2.4);
    roundRect(ctx, 20, 104, 220, 22, 6, '#9c6844', 2.4);

    // Long stainless/laminate hostel dining table
    roundRect(ctx, 10, 32, 240, 70, 8, '#e3d5be', 3);

    // Steel thalis & water tumblers
    const plates = [54, 130, 206];
    for (const px of plates) {
      ctx.fillStyle = '#c8d6de';
      ctx.beginPath();
      ctx.arc(px, 66, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Tiny food katoris on thali
      ctx.fillStyle = '#e6a832';
      ctx.beginPath();
      ctx.arc(px - 6, 61, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8603c';
      ctx.beginPath();
      ctx.arc(px + 6, 61, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9ec';
      ctx.beginPath();
      ctx.arc(px, 72, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  createCanvasTex(scene, 'prop_water_cooler', 82, 92, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    ctx.fillRect(12, 16, 62, 70);
    roundRect(ctx, 10, 10, 62, 72, 8, '#b8c8d1', 2.8);
    roundRect(ctx, 16, 16, 50, 24, 5, '#dce7ed', 2);
    roundRect(ctx, 20, 56, 42, 18, 4, '#5a6e7a', 2);
    ctx.fillStyle = '#5bd4f0';
    ctx.beginPath();
    ctx.arc(32, 52, 4, 0, Math.PI * 2);
    ctx.arc(50, 52, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // ---- CHAI TAPRI ASSETS ----
  createCanvasTex(scene, 'prop_chai_stall', 350, 146, (ctx) => {
    // Warm tapri bulb glow
    const glow = ctx.createRadialGradient(175, 76, 10, 175, 76, 150);
    glow.addColorStop(0, 'rgba(255, 198, 102, 0.36)');
    glow.addColorStop(1, 'rgba(255, 198, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 350, 146);

    ctx.fillStyle = 'rgba(45, 34, 28, 0.26)';
    ctx.fillRect(22, 30, 308, 104);

    // Wooden roadside chai counter
    roundRect(ctx, 18, 24, 314, 102, 10, '#8f5936', 3.2);
    roundRect(ctx, 26, 32, 298, 80, 7, '#b87a4b', 2.2);

    // Tin awning stripes at top
    for (let sx = 22; sx < 326; sx += 26) {
      ctx.fillStyle = ((sx - 22) / 26) % 2 === 0 ? '#d95d4c' : '#fff4d8';
      ctx.fillRect(sx, 14, 26, 18);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(22, 14, 306, 18);

    // Gas stove + steaming aluminum chai kettle
    ctx.fillStyle = '#333b45';
    ctx.beginPath();
    ctx.arc(104, 72, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d3dce2';
    ctx.beginPath();
    ctx.arc(104, 72, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b96d32';
    ctx.beginPath();
    ctx.arc(104, 72, 10, 0, Math.PI * 2);
    ctx.fill();

    // Cutting chai glass rack
    roundRect(ctx, 156, 46, 72, 50, 6, '#5c4639', 2.2);
    for (let gx = 170; gx <= 214; gx += 22) {
      for (let gy = 58; gy <= 84; gy += 22) {
        ctx.fillStyle = '#d48a42';
        ctx.beginPath();
        ctx.arc(gx, gy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    }

    // Glass biscuit & bun maska jars
    const jars: Array<[number, string]> = [
      [258, '#f6cf6f'],
      [294, '#e8955a']
    ];
    for (const [jx, fill] of jars) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(jx, 68, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = '#d95d4c';
      ctx.beginPath();
      ctx.arc(jx, 68, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  createCanvasTex(scene, 'prop_chai_bench', 190, 64, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.24)';
    ctx.fillRect(10, 14, 172, 44);
    roundRect(ctx, 8, 8, 174, 44, 8, '#a1673f', 2.8);
    ctx.strokeStyle = 'rgba(45, 34, 28, 0.28)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(176, 24);
    ctx.moveTo(14, 38);
    ctx.lineTo(176, 38);
    ctx.stroke();
  });

  createCanvasTex(scene, 'prop_chai_stool', 48, 48, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.22)';
    ctx.beginPath();
    ctx.ellipse(24, 28, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d95d4c';
    ctx.beginPath();
    ctx.arc(24, 24, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = '#b54638';
    ctx.beginPath();
    ctx.arc(24, 24, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // ---- TERRACE ASSETS ----
  createCanvasTex(scene, 'prop_water_tank', 148, 148, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.26)';
    ctx.beginPath();
    ctx.ellipse(76, 84, 62, 54, 0, 0, Math.PI * 2);
    ctx.fill();

    // Classic Indian rooftop black ribbed Sintex tank
    ctx.fillStyle = '#333942';
    ctx.beginPath();
    ctx.arc(74, 74, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.strokeStyle = '#4c5563';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(74, 74, 44, 0, Math.PI * 2);
    ctx.stroke();

    // Top lid
    ctx.fillStyle = '#252a30';
    ctx.beginPath();
    ctx.arc(74, 74, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  });

  createCanvasTex(scene, 'prop_terrace_bench', 210, 74, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    ctx.fillRect(10, 18, 192, 48);
    roundRect(ctx, 8, 10, 194, 50, 9, '#b57b4e', 3);
    roundRect(ctx, 14, 14, 182, 14, 5, '#96613a', 2);
    // Cozy cushion on one side
    roundRect(ctx, 134, 26, 48, 26, 7, '#e6a832', 2.2);
  });

  createCanvasTex(scene, 'prop_potted_plant', 64, 64, (ctx) => {
    ctx.fillStyle = 'rgba(45, 34, 28, 0.2)';
    ctx.beginPath();
    ctx.ellipse(32, 38, 22, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta pot rim
    ctx.fillStyle = '#c86a46';
    ctx.beginPath();
    ctx.arc(32, 32, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Lush green leaves
    const leaves: Array<[number, number, number, string]> = [
      [22, 24, 11, '#4f8f52'],
      [42, 26, 11, '#5ca35f'],
      [32, 38, 12, '#437c46'],
      [32, 22, 10, '#72b875']
    ];
    for (const [lx, ly, lr, col] of leaves) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  });
}
