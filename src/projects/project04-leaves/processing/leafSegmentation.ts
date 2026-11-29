/**
 * Leaf Segmentation — HSV and grayscale thresholding for green-leaf extraction.
 *
 * All processing is pure-canvas, in-browser. No external dependencies.
 */

/* ─── Types ────────────────────────────────────────── */

export type SegmentationMode = 'hsv' | 'grayscale';

export interface HSVRange {
  hMin: number; // 0-360
  hMax: number; // 0-360
  sMin: number; // 0-100
  sMax: number; // 0-100
  vMin: number; // 0-100
  vMax: number; // 0-100
}

export interface LeafSegmentationParams {
  mode: SegmentationMode;
  hsv: HSVRange;
  grayThreshold: number; // 0-255 for grayscale Otsu / manual
  morphClean: boolean; // apply small opening to clean noise
  calibration: number; // pixels per mm (0 = disabled)
}

export interface LeafSegmentationResult {
  hsvImageData: ImageData;      // HSV-mapped visualization
  grayImageData: ImageData;     // Grayscale conversion
  binaryMask: ImageData;        // Binary mask (white = leaf)
  segmentedOverlay: ImageData;  // Original with non-leaf blacked out
  foregroundPixels: number;
  totalPixels: number;
  coveragePercent: number;
  areaPixels: number;
  physicalAreaMm2: number | null; // null if calibration disabled
}

export const DEFAULT_HSV: HSVRange = {
  hMin: 35,
  hMax: 150,
  sMin: 20,
  sMax: 100,
  vMin: 20,
  vMax: 100,
};

export const DEFAULT_PARAMS: LeafSegmentationParams = {
  mode: 'hsv',
  hsv: { ...DEFAULT_HSV },
  grayThreshold: 128,
  morphClean: true,
  calibration: 0,
};

/* ─── Colour-Space Helpers ─────────────────────────── */

/** RGB [0-255] → HSV  h[0-360], s[0-100], v[0-100] */
function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rN = r / 255, gN = g / 255, bN = b / 255;
  const max = Math.max(rN, gN, bN);
  const min = Math.min(rN, gN, bN);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rN) h = ((gN - bN) / d) % 6;
    else if (max === gN) h = (bN - rN) / d + 2;
    else h = (rN - gN) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return [h, s, v];
}

/** Build an HSV-mapped visualization of the input image. */
function buildHsvVis(src: ImageData): ImageData {
  const { data, width, height } = src;
  const out = new ImageData(width, height);
  for (let i = 0; i < data.length; i += 4) {
    const [h, s, v] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    out.data[i] = Math.round((h / 360) * 255);
    out.data[i + 1] = Math.round((s / 100) * 255);
    out.data[i + 2] = Math.round((v / 100) * 255);
    out.data[i + 3] = 255;
  }
  return out;
}

/** Convert to grayscale ImageData */
function toGrayImageData(src: ImageData): ImageData {
  const { data, width, height } = src;
  const out = new ImageData(width, height);
  for (let i = 0; i < data.length; i += 4) {
    const g = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    out.data[i] = g;
    out.data[i + 1] = g;
    out.data[i + 2] = g;
    out.data[i + 3] = 255;
  }
  return out;
}

/* ─── Thresholding ─────────────────────────────────── */

/** HSV range thresholding → binary mask (255 = leaf, 0 = bg). */
function hsvThreshold(src: ImageData, range: HSVRange): Uint8Array {
  const { data, width, height } = src;
  const n = width * height;
  const mask: Uint8Array = new Uint8Array(n);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const [h, s, v] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    const inH = range.hMin <= range.hMax
      ? h >= range.hMin && h <= range.hMax
      : h >= range.hMin || h <= range.hMax; // wrapping hue
    const inS = s >= range.sMin && s <= range.sMax;
    const inV = v >= range.vMin && v <= range.vMax;
    mask[p] = inH && inS && inV ? 255 : 0;
  }
  return mask;
}

/** Grayscale threshold → binary mask. Pixels < threshold are foreground (leaf = dark on white bg common). */
function grayThreshold(src: ImageData, thresh: number, invert: boolean): Uint8Array {
  const { data, width, height } = src;
  const n = width * height;
  const mask: Uint8Array = new Uint8Array(n);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (invert) {
      mask[p] = g < thresh ? 255 : 0;
    } else {
      mask[p] = g >= thresh ? 255 : 0;
    }
  }
  return mask;
}

/* ─── Morphological Cleaning ───────────────────────── */

/** 3×3 erosion followed by 3×3 dilation (opening) to remove small noise. */
function morphOpen3x3(mask: Uint8Array, w: number, h: number): Uint8Array {
  const eroded = erode3x3(mask, w, h);
  return dilate3x3(eroded, w, h);
}

function erode3x3(mask: Uint8Array, w: number, h: number): Uint8Array {
  const out: Uint8Array = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let all = true;
      for (let dy = -1; dy <= 1 && all; dy++) {
        for (let dx = -1; dx <= 1 && all; dx++) {
          if (mask[(y + dy) * w + (x + dx)] === 0) all = false;
        }
      }
      out[y * w + x] = all ? 255 : 0;
    }
  }
  return out;
}

function dilate3x3(mask: Uint8Array, w: number, h: number): Uint8Array {
  const out: Uint8Array = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let any_ = false;
      for (let dy = -1; dy <= 1 && !any_; dy++) {
        for (let dx = -1; dx <= 1 && !any_; dx++) {
          if (mask[(y + dy) * w + (x + dx)] === 255) any_ = true;
        }
      }
      out[y * w + x] = any_ ? 255 : 0;
    }
  }
  return out;
}

/* ─── ImageData Builders ───────────────────────────── */

function maskToImageData(mask: Uint8Array, w: number, h: number): ImageData {
  const out = new ImageData(w, h);
  for (let p = 0; p < mask.length; p++) {
    const v = mask[p];
    const i = p * 4;
    out.data[i] = v;
    out.data[i + 1] = v;
    out.data[i + 2] = v;
    out.data[i + 3] = 255;
  }
  return out;
}

function overlaySegmented(src: ImageData, mask: Uint8Array): ImageData {
  const { data, width, height } = src;
  const out = new ImageData(width, height);
  for (let p = 0; p < mask.length; p++) {
    const i = p * 4;
    if (mask[p] === 255) {
      out.data[i] = data[i];
      out.data[i + 1] = data[i + 1];
      out.data[i + 2] = data[i + 2];
    } else {
      out.data[i] = 0;
      out.data[i + 1] = 0;
      out.data[i + 2] = 0;
    }
    out.data[i + 3] = 255;
  }
  return out;
}

/* ─── Main Entry Point ─────────────────────────────── */

export function segmentLeaves(
  src: ImageData,
  params: LeafSegmentationParams
): LeafSegmentationResult {
  const { width, height } = src;
  const totalPixels = width * height;

  // Build visualizations
  const hsvImageData = buildHsvVis(src);
  const grayImageData = toGrayImageData(src);

  // Threshold
  let mask: Uint8Array;
  if (params.mode === 'hsv') {
    mask = hsvThreshold(src, params.hsv);
  } else {
    mask = grayThreshold(src, params.grayThreshold, true);
  }

  // Morphological cleaning
  if (params.morphClean) {
    mask = morphOpen3x3(mask, width, height);
  }

  // Build outputs
  const binaryMask = maskToImageData(mask, width, height);
  const segmentedOverlay = overlaySegmented(src, mask);

  // Metrics
  let foregroundPixels = 0;
  for (let p = 0; p < mask.length; p++) {
    if (mask[p] === 255) foregroundPixels++;
  }
  const coveragePercent = totalPixels > 0 ? (foregroundPixels / totalPixels) * 100 : 0;
  const areaPixels = foregroundPixels;
  let physicalAreaMm2: number | null = null;
  if (params.calibration > 0) {
    const pxPerMm = params.calibration;
    physicalAreaMm2 = foregroundPixels / (pxPerMm * pxPerMm);
  }

  return {
    hsvImageData,
    grayImageData,
    binaryMask,
    segmentedOverlay,
    foregroundPixels,
    totalPixels,
    coveragePercent,
    areaPixels,
    physicalAreaMm2,
  };
}
