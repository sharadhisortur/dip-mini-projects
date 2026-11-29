/**
 * Canvas-generated sample leaf images for Project 04.
 * No external URLs — everything is drawn locally with Canvas API.
 */

export interface SampleLeafImage {
  id: string;
  name: string;
  description: string;
  category: string;
  dataUrl: string;
}

let cachedSamples: SampleLeafImage[] | null = null;

export function getProject04Samples(): SampleLeafImage[] {
  if (cachedSamples) return cachedSamples;
  cachedSamples = [
    buildSingleLeaf(),
    buildMultipleLeaves(),
    buildLeafOnSoil(),
  ];
  return cachedSamples;
}

/* ── Helper: leaf shape bezier ─────────────────────── */

function drawLeafShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  rotation: number,
  fillColor: string,
  veinColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  // Leaf body
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.bezierCurveTo(w / 2, -h / 3, w / 2, h / 3, 0, h / 2);
  ctx.bezierCurveTo(-w / 2, h / 3, -w / 2, -h / 3, 0, -h / 2);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();

  // Mid-rib
  ctx.beginPath();
  ctx.moveTo(0, -h / 2 + 4);
  ctx.lineTo(0, h / 2 - 4);
  ctx.strokeStyle = veinColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Side veins
  for (let i = 1; i <= 4; i++) {
    const yOff = -h / 2 + (h * i) / 5;
    ctx.beginPath();
    ctx.moveTo(0, yOff);
    ctx.quadraticCurveTo(w * 0.3, yOff - 6, w * 0.35, yOff + 2);
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, yOff);
    ctx.quadraticCurveTo(-w * 0.3, yOff - 6, -w * 0.35, yOff + 2);
    ctx.stroke();
  }

  ctx.restore();
}

/* ── Sample 1: Single large leaf on white BG ───────── */

function buildSingleLeaf(): SampleLeafImage {
  const W = 400, H = 300;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // White / light grey background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#f5f5f0');
  bgGrad.addColorStop(1, '#e8e8e0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Slight paper texture
  for (let i = 0; i < 800; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.03})`;
    ctx.fillRect(x, y, 1, 1);
  }

  // Single large leaf
  drawLeafShape(ctx, W / 2, H / 2, 130, 200, -0.15, '#3a8c3f', '#2d6b31');

  // Slight shadow
  ctx.save();
  ctx.translate(W / 2 + 8, H / 2 + 8);
  ctx.rotate(-0.15);
  ctx.beginPath();
  ctx.moveTo(0, -100);
  ctx.bezierCurveTo(65, -67, 65, 67, 0, 100);
  ctx.bezierCurveTo(-65, 67, -65, -67, 0, -100);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fill();
  ctx.restore();

  // Petiole / stem
  ctx.beginPath();
  ctx.moveTo(W / 2 + 8, H / 2 + 100);
  ctx.quadraticCurveTo(W / 2 + 20, H / 2 + 140, W / 2 + 15, H - 10);
  ctx.strokeStyle = '#5c8a40';
  ctx.lineWidth = 3;
  ctx.stroke();

  return {
    id: 'single-leaf',
    name: 'Single Leaf',
    description: 'One green leaf on white background',
    category: 'Simple',
    dataUrl: c.toDataURL('image/png'),
  };
}

/* ── Sample 2: Multiple overlapping leaves ─────────── */

function buildMultipleLeaves(): SampleLeafImage {
  const W = 400, H = 300;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // Light blue-ish background (like a table)
  ctx.fillStyle = '#d0d8de';
  ctx.fillRect(0, 0, W, H);

  // Slight noise
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.04})`;
    ctx.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
  }

  // 5 leaves of varying shades and sizes
  const leaves: Array<{ cx: number; cy: number; w: number; h: number; rot: number; fill: string; vein: string }> = [
    { cx: 120, cy: 100, w: 90, h: 140, rot: -0.3, fill: '#4a9e50', vein: '#367a3a' },
    { cx: 250, cy: 90, w: 70, h: 120, rot: 0.4, fill: '#3d8842', vein: '#2b6530' },
    { cx: 180, cy: 180, w: 100, h: 160, rot: 0.1, fill: '#2f7a35', vein: '#1e5c24' },
    { cx: 310, cy: 190, w: 80, h: 130, rot: -0.5, fill: '#55a85a', vein: '#3f8244' },
    { cx: 90, cy: 220, w: 65, h: 100, rot: 0.6, fill: '#47964c', vein: '#357338' },
  ];

  for (const l of leaves) {
    drawLeafShape(ctx, l.cx, l.cy, l.w, l.h, l.rot, l.fill, l.vein);
  }

  return {
    id: 'multi-leaves',
    name: 'Multiple Leaves',
    description: 'Five overlapping leaves on grey surface',
    category: 'Medium',
    dataUrl: c.toDataURL('image/png'),
  };
}

/* ── Sample 3: Leaf on soil / brown BG ─────────────── */

function buildLeafOnSoil(): SampleLeafImage {
  const W = 400, H = 300;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // Brown / soil background
  const soilGrad = ctx.createLinearGradient(0, 0, W, H);
  soilGrad.addColorStop(0, '#6b4c2a');
  soilGrad.addColorStop(0.5, '#7a5a35');
  soilGrad.addColorStop(1, '#5c3f20');
  ctx.fillStyle = soilGrad;
  ctx.fillRect(0, 0, W, H);

  // Soil texture
  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const br = 40 + Math.random() * 60;
    ctx.fillStyle = `rgba(${br},${br * 0.7},${br * 0.4},${0.2 + Math.random() * 0.3})`;
    ctx.fillRect(x, y, 1 + Math.random() * 3, 1 + Math.random() * 2);
  }

  // Two leaves — one fresh green, one yellowing
  drawLeafShape(ctx, 160, 150, 110, 170, -0.2, '#3c9141', '#2d7332');

  // Yellowing leaf — to show segmentation challenges
  drawLeafShape(ctx, 290, 170, 85, 130, 0.35, '#7cad45', '#638830');

  // A small leaf
  drawLeafShape(ctx, 100, 240, 50, 75, 0.7, '#44993f', '#357630');

  return {
    id: 'leaf-soil',
    name: 'Leaf on Soil',
    description: 'Leaves on brown soil background (challenging)',
    category: 'Hard',
    dataUrl: c.toDataURL('image/png'),
  };
}
