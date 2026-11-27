export interface MorphSampleItem {
  id: string;
  name: string;
  category: string;
  description: string;
  dataUrl: string;
}

function makeCanvas(w = 360, h = 260): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function createWashersAndGearsSample(): string {
  const [c, ctx] = makeCanvas();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 360, 260);

  // Metal plate / washer 1 with large hole and small bolt holes
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(105, 130, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(105, 130, 22, 0, Math.PI * 2);
  ctx.fill();
  for (let a = 0; a < 4; a++) {
    const ang = (a * Math.PI) / 2;
    ctx.beginPath();
    ctx.arc(105 + Math.cos(ang) * 42, 130 + Math.sin(ang) * 42, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hollow rectangular bracket with narrow gap + interior holes
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(205, 58, 115, 144);

  // Interior holes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(228, 82, 32, 32);
  ctx.beginPath();
  ctx.arc(285, 152, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(236, 164, 8, 0, Math.PI * 2);
  ctx.fill();

  // Narrow 3px notch/gap on right edge to show closing vs region filling
  ctx.fillRect(310, 118, 12, 4);

  return c.toDataURL('image/png');
}

function createBubblesCellsSample(): string {
  const [c, ctx] = makeCanvas();
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 360, 260);

  // Clustered cell-like blobs with multiple internal vacuoles/bubbles
  const cells = [
    { x: 90, y: 90, rx: 46, ry: 38, holes: [{ dx: -10, dy: -6, r: 10 }, { dx: 15, dy: 10, r: 7 }] },
    { x: 205, y: 80, rx: 52, ry: 42, holes: [{ dx: 0, dy: 0, r: 16 }, { dx: -22, dy: 12, r: 5 }] },
    { x: 145, y: 185, rx: 58, ry: 40, holes: [{ dx: -18, dy: -4, r: 11 }, { dx: 16, dy: 5, r: 13 }, { dx: 2, dy: -16, r: 4 }] },
    { x: 280, y: 175, rx: 42, ry: 44, holes: [{ dx: 0, dy: 0, r: 12 }] },
  ];

  for (const cell of cells) {
    ctx.fillStyle = '#dbeafe';
    ctx.beginPath();
    ctx.ellipse(cell.x, cell.y, cell.rx, cell.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111827';
    for (const h of cell.holes) {
      ctx.beginPath();
      ctx.arc(cell.x + h.dx, cell.y + h.dy, h.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return c.toDataURL('image/png');
}

function createPcbPadsSample(): string {
  const [c, ctx] = makeCanvas();
  ctx.fillStyle = '#091510';
  ctx.fillRect(0, 0, 360, 260);

  // Copper pads & traces with drill holes (vias)
  ctx.strokeStyle = '#d1fae5';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(75, 75);
  ctx.lineTo(180, 75);
  ctx.lineTo(180, 185);
  ctx.lineTo(285, 185);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(75, 185);
  ctx.lineTo(130, 185);
  ctx.stroke();

  const pads = [
    { x: 75, y: 75, r: 24, hole: 9 },
    { x: 180, y: 75, r: 20, hole: 7 },
    { x: 180, y: 185, r: 22, hole: 8 },
    { x: 285, y: 185, r: 28, hole: 11 },
    { x: 75, y: 185, r: 24, hole: 8 },
    { x: 275, y: 75, r: 30, hole: 13 },
  ];

  for (const p of pads) {
    ctx.fillStyle = '#ecfdf5';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#091510';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.hole, 0, Math.PI * 2);
    ctx.fill();
  }

  return c.toDataURL('image/png');
}

function createPorousRingsSample(): string {
  const [c, ctx] = makeCanvas();
  // Light background so user can also test inversion!
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 360, 260);

  // Dark objects with bright holes (great for testing invert toggle)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(110, 130, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(255, 130, 58, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(110, 130, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(242, 118, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(270, 146, 15, 0, Math.PI * 2);
  ctx.fill();

  return c.toDataURL('image/png');
}

let cached: MorphSampleItem[] | null = null;

export function getProject02Samples(): MorphSampleItem[] {
  if (cached) return cached;
  cached = [
    {
      id: 'washers',
      name: 'Washers & Bracket',
      category: 'Manufacturing',
      description: 'Hollow industrial parts with large holes and a narrow edge gap.',
      dataUrl: createWashersAndGearsSample(),
    },
    {
      id: 'cells',
      name: 'Microscopy Bubbles',
      category: 'Biomedical',
      description: 'Segmented cells containing multiple interior vacuoles.',
      dataUrl: createBubblesCellsSample(),
    },
    {
      id: 'pcb',
      name: 'PCB Copper Pads',
      category: 'Electronics',
      description: 'Circuit traces and circular pads with central drill vias.',
      dataUrl: createPcbPadsSample(),
    },
    {
      id: 'porous-light',
      name: 'Dark Rings (Light BG)',
      category: 'Inversion Test',
      description: 'Dark foreground objects on light background — test inversion.',
      dataUrl: createPorousRingsSample(),
    },
  ];
  return cached;
}
