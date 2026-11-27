import { toGrayscale } from '../../../utils/image/imageIO';

export type SEShape = 'square' | 'disk' | 'cross';
export type SESize = 3 | 5 | 7;
export type ConnectivityType = 4 | 8;
export type ThresholdMethod = 'otsu' | 'manual';

export interface StructuringElement {
  shape: SEShape;
  size: SESize;
  offsets: Array<[number, number]>; // [dy, dx]
  matrix: number[][];
}

/**
 * Computes Otsu's optimal global threshold (0..255) from a grayscale array.
 */
export function computeOtsuThreshold(gray: Float32Array): number {
  const hist = new Uint32Array(256);
  const total = gray.length;
  for (let i = 0; i < total; i++) {
    const v = Math.max(0, Math.min(255, Math.round(gray[i])));
    hist[v]++;
  }

  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];

  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 127;

  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;

    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const betweenVar = wB * wF * (mB - mF) * (mB - mF);
    if (betweenVar > maxVar) {
      maxVar = betweenVar;
      threshold = t;
    }
  }
  return threshold;
}

/**
 * Generates grayscale ImageData and binary mask (0 or 1 per pixel).
 */
export function preprocessToBinary(
  source: ImageData,
  method: ThresholdMethod,
  manualThreshold: number,
  invert: boolean
): {
  grayscaleImageData: ImageData;
  binaryMask: Uint8Array;
  binaryImageData: ImageData;
  usedThreshold: number;
} {
  const { width, height } = source;
  const n = width * height;
  const gray = toGrayscale(source);
  const usedThreshold = method === 'otsu' ? computeOtsuThreshold(gray) : manualThreshold;

  const grayOut = new Uint8ClampedArray(n * 4);
  const binOut = new Uint8ClampedArray(n * 4);
  const binaryMask = new Uint8Array(n);

  for (let p = 0, i = 0; p < n; p++, i += 4) {
    const g = Math.max(0, Math.min(255, Math.round(gray[p])));
    grayOut[i] = g;
    grayOut[i + 1] = g;
    grayOut[i + 2] = g;
    grayOut[i + 3] = 255;

    let fg = g >= usedThreshold ? 1 : 0;
    if (invert) fg = 1 - fg;
    binaryMask[p] = fg;

    const bv = fg ? 255 : 0;
    binOut[i] = bv;
    binOut[i + 1] = bv;
    binOut[i + 2] = bv;
    binOut[i + 3] = 255;
  }

  return {
    grayscaleImageData: new ImageData(grayOut, width, height),
    binaryMask,
    binaryImageData: new ImageData(binOut, width, height),
    usedThreshold,
  };
}

/**
 * Builds a structuring element of given shape and odd size (3, 5, 7).
 */
export function buildStructuringElement(shape: SEShape, size: SESize): StructuringElement {
  const r = Math.floor(size / 2);
  const offsets: Array<[number, number]> = [];
  const matrix: number[][] = [];

  for (let dy = -r; dy <= r; dy++) {
    const row: number[] = [];
    for (let dx = -r; dx <= r; dx++) {
      let active = false;
      if (shape === 'square') {
        active = true;
      } else if (shape === 'cross') {
        active = dy === 0 || dx === 0;
      } else {
        // disk
        active = dx * dx + dy * dy <= r * r + 0.25;
      }
      row.push(active ? 1 : 0);
      if (active) offsets.push([dy, dx]);
    }
    matrix.push(row);
  }

  return { shape, size, offsets, matrix };
}

export function maskToImageData(mask: Uint8Array, width: number, height: number): ImageData {
  const out = new Uint8ClampedArray(width * height * 4);
  for (let p = 0, i = 0; p < mask.length; p++, i += 4) {
    const v = mask[p] ? 255 : 0;
    out[i] = v;
    out[i + 1] = v;
    out[i + 2] = v;
    out[i + 3] = 255;
  }
  return new ImageData(out, width, height);
}

/**
 * Binary dilation: A ⊕ B
 */
export function dilateBinary(
  mask: Uint8Array,
  width: number,
  height: number,
  se: StructuringElement
): Uint8Array {
  const out = new Uint8Array(width * height);
  const { offsets } = se;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      let hit = 0;
      for (let k = 0; k < offsets.length; k++) {
        const ny = y + offsets[k][0];
        const nx = x + offsets[k][1];
        if (ny >= 0 && ny < height && nx >= 0 && nx < width) {
          if (mask[ny * width + nx] === 1) {
            hit = 1;
            break;
          }
        }
      }
      out[rowOffset + x] = hit;
    }
  }
  return out;
}

/**
 * Binary erosion: A ⊖ B (pixels outside image boundary are treated as 0).
 */
export function erodeBinary(
  mask: Uint8Array,
  width: number,
  height: number,
  se: StructuringElement
): Uint8Array {
  const out = new Uint8Array(width * height);
  const { offsets } = se;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      let fit = 1;
      for (let k = 0; k < offsets.length; k++) {
        const ny = y + offsets[k][0];
        const nx = x + offsets[k][1];
        if (ny < 0 || ny >= height || nx < 0 || nx >= width || mask[ny * width + nx] === 0) {
          fit = 0;
          break;
        }
      }
      out[rowOffset + x] = fit;
    }
  }
  return out;
}

/**
 * Morphological Closing: A • B = (A ⊕ B) ⊖ B
 */
export function closingBinary(
  mask: Uint8Array,
  width: number,
  height: number,
  se: StructuringElement
): Uint8Array {
  const dilated = dilateBinary(mask, width, height, se);
  return erodeBinary(dilated, width, height, se);
}

/**
 * Finds connected components on a binary mask (value === targetVal).
 * Returns component labels (0 = non-target, 1..count = component ID) and metadata.
 */
export function labelConnectedComponents(
  mask: Uint8Array,
  width: number,
  height: number,
  connectivity: ConnectivityType,
  targetVal: 0 | 1 = 1
): {
  labels: Int32Array;
  count: number;
  touchesBorder: boolean[];
  seeds: number[]; // one pixel index per component
} {
  const n = width * height;
  const labels = new Int32Array(n);
  const touchesBorder: boolean[] = [false]; // 1-indexed
  const seeds: number[] = [-1];
  const queue = new Int32Array(n);

  const dirs =
    connectivity === 8
      ? [
          [-1, -1], [-1, 0], [-1, 1],
          [0, -1],           [0, 1],
          [1, -1],  [1, 0],  [1, 1],
        ]
      : [
          [-1, 0],
          [0, -1], [0, 1],
          [1, 0],
        ];

  let count = 0;
  for (let p = 0; p < n; p++) {
    if (mask[p] !== targetVal || labels[p] !== 0) continue;

    count++;
    labels[p] = count;
    seeds.push(p);
    let border = false;
    let head = 0;
    let tail = 0;
    queue[tail++] = p;

    while (head < tail) {
      const curr = queue[head++];
      const cy = Math.floor(curr / width);
      const cx = curr % width;

      if (cy === 0 || cy === height - 1 || cx === 0 || cx === width - 1) {
        border = true;
      }

      for (let d = 0; d < dirs.length; d++) {
        const ny = cy + dirs[d][0];
        const nx = cx + dirs[d][1];
        if (ny < 0 || ny >= height || nx < 0 || nx >= width) continue;
        const np = ny * width + nx;
        if (mask[np] === targetVal && labels[np] === 0) {
          labels[np] = count;
          queue[tail++] = np;
        }
      }
    }
    touchesBorder.push(border);
  }

  return { labels, count, touchesBorder, seeds };
}

/**
 * Iterative Morphological Region Filling:
 *   X(k+1) = (X(k) ⊕ B) ∩ A^c
 * Seeds X(0) with one pixel inside each enclosed background component (hole)
 * so external background is preserved while all enclosed holes are filled.
 */
export function regionFillBinary(
  mask: Uint8Array,
  width: number,
  height: number,
  se: StructuringElement,
  connectivity: ConnectivityType,
  maxIterations = 2500
): {
  filledMask: Uint8Array;
  iterations: number;
  initialHoleCount: number;
  converged: boolean;
} {
  const n = width * height;
  // Background connectivity is dual or user-chosen; check enclosed background components (targetVal = 0)
  const bgComp = labelConnectedComponents(mask, width, height, connectivity === 8 ? 4 : 8, 0);

  let X: Uint8Array = new Uint8Array(n);
  let initialHoleCount = 0;
  for (let c = 1; c <= bgComp.count; c++) {
    if (!bgComp.touchesBorder[c]) {
      initialHoleCount++;
      X[bgComp.seeds[c]] = 1;
    }
  }

  if (initialHoleCount === 0) {
    return {
      filledMask: new Uint8Array(mask),
      iterations: 0,
      initialHoleCount: 0,
      converged: true,
    };
  }

  let iterations = 0;
  let converged = false;

  while (iterations < maxIterations) {
    iterations++;
    const dilated = dilateBinary(X, width, height, se);
    let changed = false;

    for (let p = 0; p < n; p++) {
      // Intersect with A^c (mask[p] === 0)
      const nextVal = dilated[p] === 1 && mask[p] === 0 ? 1 : 0;
      if (nextVal !== X[p]) changed = true;
      dilated[p] = nextVal;
    }

    X = dilated;
    if (!changed) {
      converged = true;
      break;
    }
  }

  const filledMask = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    filledMask[p] = mask[p] === 1 || X[p] === 1 ? 1 : 0;
  }

  return { filledMask, iterations, initialHoleCount, converged };
}
