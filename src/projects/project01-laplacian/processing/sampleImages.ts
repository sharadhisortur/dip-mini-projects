export interface SampleImageItem {
  id: string;
  name: string;
  category: string;
  description: string;
  dataUrl: string;
}

function makeCanvas(w = 420, h = 300): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function createLandscapeSample(): string {
  const [c, ctx] = makeCanvas();
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, '#1e3a5f');
  sky.addColorStop(0.6, '#3b6b9b');
  sky.addColorStop(1, '#d97757');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 420, 190);

  // Soft sun
  const sun = ctx.createRadialGradient(310, 82, 4, 310, 82, 46);
  sun.addColorStop(0, '#fef08a');
  sun.addColorStop(0.4, 'rgba(251, 191, 36, 0.5)');
  sun.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(310, 82, 46, 0, Math.PI * 2);
  ctx.fill();

  // Distant mountain range
  ctx.fillStyle = '#2c4159';
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.lineTo(65, 118);
  ctx.lineTo(135, 152);
  ctx.lineTo(215, 96);
  ctx.lineTo(295, 146);
  ctx.lineTo(365, 110);
  ctx.lineTo(420, 148);
  ctx.lineTo(420, 190);
  ctx.closePath();
  ctx.fill();

  // Foreground ridge + trees
  ctx.fillStyle = '#142230';
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.lineTo(90, 148);
  ctx.lineTo(185, 178);
  ctx.lineTo(275, 136);
  ctx.lineTo(420, 174);
  ctx.lineTo(420, 190);
  ctx.closePath();
  ctx.fill();

  // Lake water with ripples
  const lake = ctx.createLinearGradient(0, 190, 0, 300);
  lake.addColorStop(0, '#274363');
  lake.addColorStop(1, '#0f1c2e');
  ctx.fillStyle = lake;
  ctx.fillRect(0, 190, 420, 110);

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 198; y < 292; y += 8) {
    const halfW = 14 + (y - 190) * 0.45;
    ctx.beginPath();
    ctx.moveTo(310 - halfW, y);
    ctx.lineTo(310 + halfW, y);
    ctx.stroke();
  }
  return c.toDataURL('image/png');
}

function createPortraitSample(): string {
  const [c, ctx] = makeCanvas();
  const bg = ctx.createRadialGradient(210, 130, 20, 210, 150, 240);
  bg.addColorStop(0, '#334155');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 420, 300);

  // Soft studio rim halo
  const halo = ctx.createRadialGradient(210, 115, 25, 210, 115, 95);
  halo.addColorStop(0, 'rgba(148, 163, 184, 0.35)');
  halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(210, 115, 95, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(210, 285, 118, 86, 0, Math.PI, 0);
  ctx.fill();

  // Neck
  ctx.fillStyle = '#c49a82';
  ctx.fillRect(190, 168, 40, 45);

  // Face with soft shading
  const skin = ctx.createRadialGradient(195, 112, 10, 210, 125, 68);
  skin.addColorStop(0, '#e5bfa8');
  skin.addColorStop(1, '#a97a63');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(210, 122, 48, 58, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = '#171717';
  ctx.beginPath();
  ctx.ellipse(210, 92, 51, 36, 0, Math.PI, 0);
  ctx.fill();

  // Subtle facial features (eyes, brow, mouth)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(192, 118, 5.5, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(228, 118, 5.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7c4d3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(197, 147);
  ctx.quadraticCurveTo(210, 154, 223, 147);
  ctx.stroke();

  return c.toDataURL('image/png');
}

function createArchitectureSample(): string {
  const [c, ctx] = makeCanvas();
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#0c192c');
  sky.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 420, 300);

  // Modern glass building
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(70, 42, 150, 258);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(220, 86, 130, 214);

  // Crisp window grid
  for (let y = 58; y < 285; y += 22) {
    for (let x = 84; x < 208; x += 24) {
      ctx.fillStyle = (x + y) % 5 === 0 ? '#38bdf8' : '#334155';
      ctx.fillRect(x, y, 15, 13);
    }
  }
  for (let y = 100; y < 285; y += 20) {
    for (let x = 234; x < 338; x += 22) {
      ctx.fillStyle = (x * y) % 7 === 0 ? '#f59e0b' : '#1e293b';
      ctx.fillRect(x, y, 13, 11);
    }
  }

  // Roofline highlights
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 42, 150, 258);
  ctx.strokeRect(220, 86, 130, 214);

  return c.toDataURL('image/png');
}

function createTextureSample(): string {
  const [c, ctx] = makeCanvas();
  ctx.fillStyle = '#292524';
  ctx.fillRect(0, 0, 420, 300);

  // Brick + woven fine texture
  const brickH = 26;
  const brickW = 54;
  for (let row = 0; row < 12; row++) {
    const offset = (row % 2) * (brickW / 2);
    for (let col = -1; col < 9; col++) {
      const x = col * brickW + offset;
      const y = row * brickH;
      const shade = 95 + ((row * 17 + col * 31) % 45);
      ctx.fillStyle = `rgb(${shade + 40}, ${Math.round(shade * 0.7)}, ${Math.round(shade * 0.55)})`;
      ctx.fillRect(x + 2, y + 2, brickW - 4, brickH - 4);
    }
  }

  // Fine concentric calibration rings in center
  ctx.save();
  ctx.translate(210, 150);
  for (let r = 82; r >= 10; r -= 10) {
    ctx.strokeStyle = r % 20 === 0 ? 'rgba(248, 250, 252, 0.85)' : 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  return c.toDataURL('image/png');
}

function createSmoothSample(): string {
  const [c, ctx] = makeCanvas();
  const grad = ctx.createLinearGradient(0, 0, 420, 300);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.45, '#1d4ed8');
  grad.addColorStop(0.8, '#06b6d4');
  grad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 420, 300);

  // Soft blurred-like spheres (smooth low-frequency regions + subtle edge)
  const orb1 = ctx.createRadialGradient(145, 145, 8, 145, 145, 76);
  orb1.addColorStop(0, '#f8fafc');
  orb1.addColorStop(0.6, '#60a5fa');
  orb1.addColorStop(1, 'rgba(29, 78, 216, 0)');
  ctx.fillStyle = orb1;
  ctx.beginPath();
  ctx.arc(145, 145, 76, 0, Math.PI * 2);
  ctx.fill();

  const orb2 = ctx.createRadialGradient(290, 175, 5, 290, 175, 58);
  orb2.addColorStop(0, '#fde68a');
  orb2.addColorStop(0.7, 'rgba(245, 158, 11, 0.4)');
  orb2.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = orb2;
  ctx.beginPath();
  ctx.arc(290, 175, 58, 0, Math.PI * 2);
  ctx.fill();

  return c.toDataURL('image/png');
}

let cachedSamples: SampleImageItem[] | null = null;

export function getProject01Samples(): SampleImageItem[] {
  if (cachedSamples) return cachedSamples;
  cachedSamples = [
    {
      id: 'landscape',
      name: 'Mountain Lake',
      category: 'Landscape',
      description: 'Ridgelines, sky gradients, and water ripples.',
      dataUrl: createLandscapeSample(),
    },
    {
      id: 'portrait',
      name: 'Studio Portrait',
      category: 'Portrait',
      description: 'Soft skin shading with subtle facial edges.',
      dataUrl: createPortraitSample(),
    },
    {
      id: 'architecture',
      name: 'Glass Facade',
      category: 'Architecture',
      description: 'Sharp geometric window grids and rooflines.',
      dataUrl: createArchitectureSample(),
    },
    {
      id: 'texture',
      name: 'Brick & Rings',
      category: 'Texture',
      description: 'High-frequency masonry and concentric rings.',
      dataUrl: createTextureSample(),
    },
    {
      id: 'smooth',
      name: 'Gradient Orbs',
      category: 'Smooth Regions',
      description: 'Low-frequency gradients sensitive to over-sharpening.',
      dataUrl: createSmoothSample(),
    },
  ];
  return cachedSamples;
}
