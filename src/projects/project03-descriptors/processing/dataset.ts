export type ShapeCategory =
  | 'circle'
  | 'triangle'
  | 'square'
  | 'rectangle'
  | 'ellipse'
  | 'irregular';

export interface DatasetSample {
  id: string;
  name: string;
  category: ShapeCategory | 'mixed';
  groundTruthObjects?: ShapeCategory[];
  description: string;
  dataUrl: string;
}

function makeCanvas(w = 320, h = 240): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#e2e8f0';
  return [c, ctx];
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>
) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function makeCircle(r: number): string {
  const [c, ctx] = makeCanvas();
  ctx.beginPath();
  ctx.arc(160, 120, r, 0, Math.PI * 2);
  ctx.fill();
  return c.toDataURL('image/png');
}

function makeSquare(side: number, angleDeg = 0): string {
  const [c, ctx] = makeCanvas();
  ctx.save();
  ctx.translate(160, 120);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.fillRect(-side / 2, -side / 2, side, side);
  ctx.restore();
  return c.toDataURL('image/png');
}

function makeRectangle(w: number, h: number, angleDeg = 0): string {
  const [c, ctx] = makeCanvas();
  ctx.save();
  ctx.translate(160, 120);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
  return c.toDataURL('image/png');
}

function makeTriangle(size: number, angleDeg = 0): string {
  const [c, ctx] = makeCanvas();
  ctx.save();
  ctx.translate(160, 125);
  ctx.rotate((angleDeg * Math.PI) / 180);
  drawPolygon(ctx, [
    [0, -size * 0.62],
    [size * 0.58, size * 0.42],
    [-size * 0.58, size * 0.42],
  ]);
  ctx.restore();
  return c.toDataURL('image/png');
}

function makeEllipse(rx: number, ry: number, angleDeg = 0): string {
  const [c, ctx] = makeCanvas();
  ctx.beginPath();
  ctx.ellipse(160, 120, rx, ry, (angleDeg * Math.PI) / 180, 0, Math.PI * 2);
  ctx.fill();
  return c.toDataURL('image/png');
}

function makeIrregular(variant: 1 | 2): string {
  const [c, ctx] = makeCanvas();
  if (variant === 1) {
    // L-shaped / notched polygon
    drawPolygon(ctx, [
      [85, 50],
      [155, 50],
      [155, 115],
      [235, 115],
      [235, 190],
      [85, 190],
    ]);
  } else {
    // Star-like irregular blob
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? 78 : 34;
      pts.push([160 + Math.cos(ang) * rad, 120 + Math.sin(ang) * rad]);
    }
    drawPolygon(ctx, pts);
  }
  return c.toDataURL('image/png');
}

function makeMixedScene(): string {
  const [c, ctx] = makeCanvas(380, 260);
  // Circle
  ctx.beginPath();
  ctx.arc(68, 72, 34, 0, Math.PI * 2);
  ctx.fill();

  // Triangle
  drawPolygon(ctx, [
    [190, 34],
    [232, 108],
    [148, 108],
  ]);

  // Square
  ctx.fillRect(272, 42, 62, 62);

  // Rectangle
  ctx.fillRect(38, 152, 108, 52);

  // Ellipse
  ctx.beginPath();
  ctx.ellipse(215, 182, 52, 26, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Irregular L-shape
  drawPolygon(ctx, [
    [295, 145],
    [325, 145],
    [325, 185],
    [355, 185],
    [355, 222],
    [295, 222],
  ]);

  return c.toDataURL('image/png');
}

let cachedDataset: DatasetSample[] | null = null;

export function getProject03Dataset(): DatasetSample[] {
  if (cachedDataset) return cachedDataset;
  cachedDataset = [
    { id: 'mixed-scene', name: 'Multi-Object Scene', category: 'mixed', description: '6 distinct shapes in one image for simultaneous comparison.', dataUrl: makeMixedScene() },
    { id: 'circle-1', name: 'Circle (Large)', category: 'circle', description: 'Circular object (r = 68 px).', dataUrl: makeCircle(68) },
    { id: 'circle-2', name: 'Circle (Medium)', category: 'circle', description: 'Circular object (r = 46 px).', dataUrl: makeCircle(46) },
    { id: 'square-1', name: 'Square (Axis-Aligned)', category: 'square', description: '110×110 square, 0°.', dataUrl: makeSquare(110, 0) },
    { id: 'square-2', name: 'Square (Small)', category: 'square', description: '76×76 square, 0°.', dataUrl: makeSquare(76, 0) },
    { id: 'rect-1', name: 'Rectangle (Wide)', category: 'rectangle', description: '160×74 elongated rectangle.', dataUrl: makeRectangle(160, 74, 0) },
    { id: 'rect-2', name: 'Rectangle (Tall)', category: 'rectangle', description: '70×150 vertical rectangle.', dataUrl: makeRectangle(70, 150, 0) },
    { id: 'tri-1', name: 'Triangle (Upright)', category: 'triangle', description: 'Equilateral-like triangle.', dataUrl: makeTriangle(130, 0) },
    { id: 'tri-2', name: 'Triangle (Rotated)', category: 'triangle', description: 'Rotated triangle (25°).', dataUrl: makeTriangle(110, 25) },
    { id: 'ellipse-1', name: 'Ellipse (Horizontal)', category: 'ellipse', description: 'Major/minor axis 82×40.', dataUrl: makeEllipse(82, 40, 0) },
    { id: 'ellipse-2', name: 'Ellipse (Tilted)', category: 'ellipse', description: 'Tilted ellipse (30°).', dataUrl: makeEllipse(76, 36, 30) },
    { id: 'irreg-1', name: 'Irregular (L-Bracket)', category: 'irregular', description: 'Non-convex L-shaped polygon.', dataUrl: makeIrregular(1) },
    { id: 'irreg-2', name: 'Irregular (Star)', category: 'irregular', description: '5-point star with high perimeter.', dataUrl: makeIrregular(2) },
  ];
  return cachedDataset;
}
