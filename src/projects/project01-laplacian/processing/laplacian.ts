import { toGrayscale } from '../../../utils/image/imageIO';

export type LaplacianKernelType = '4-neighbour' | '8-neighbour';

export interface LaplacianParams {
  kernel: LaplacianKernelType;
  strength: number; // c in g = f - c * L
  gamma: number;    // 1.0 = identity
}

export interface LaplacianStats {
  meanAbsLaplacian: number;
  maxAbsLaplacian: number;
  clippedLowPercent: number;
  clippedHighPercent: number;
  totalClippedPercent: number;
}

export interface LaplacianResult {
  sharpenedImageData: ImageData;
  laplacianMapImageData: ImageData;
  stats: LaplacianStats;
}

export const KERNELS: Record<LaplacianKernelType, number[]> = {
  '4-neighbour': [
    0, 1, 0,
    1, -4, 1,
    0, 1, 0,
  ],
  '8-neighbour': [
    1, 1, 1,
    1, -8, 1,
    1, 1, 1,
  ],
};

/**
 * Computes Laplacian response on grayscale luminance while preserving
 * color channels in the sharpened output:
 *   L(x,y) = (∇² Y)(x,y)
 *   g_c(x,y) = f_c(x,y) - strength * L(x,y)
 * Optional gamma correction (when gamma !== 1) is applied after sharpening.
 */
export function applyLaplacianSharpening(
  source: ImageData,
  params: LaplacianParams
): LaplacianResult {
  const { width, height, data } = source;
  const n = width * height;
  const gray = toGrayscale(source);
  const kernel = KERNELS[params.kernel];

  const laplacian = new Float32Array(n);
  let sumAbsL = 0;
  let maxAbsL = 0;

  // 3x3 convolution with replicate border handling
  for (let y = 0; y < height; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < height - 1 ? y + 1 : height - 1;
    const rowM1 = ym1 * width;
    const row0 = y * width;
    const rowP1 = yp1 * width;

    for (let x = 0; x < width; x++) {
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < width - 1 ? x + 1 : width - 1;

      const lVal =
        kernel[0] * gray[rowM1 + xm1] +
        kernel[1] * gray[rowM1 + x] +
        kernel[2] * gray[rowM1 + xp1] +
        kernel[3] * gray[row0 + xm1] +
        kernel[4] * gray[row0 + x] +
        kernel[5] * gray[row0 + xp1] +
        kernel[6] * gray[rowP1 + xm1] +
        kernel[7] * gray[rowP1 + x] +
        kernel[8] * gray[rowP1 + xp1];

      laplacian[row0 + x] = lVal;
      const absL = Math.abs(lVal);
      sumAbsL += absL;
      if (absL > maxAbsL) maxAbsL = absL;
    }
  }

  const out = new Uint8ClampedArray(data.length);
  const lapVis = new Uint8ClampedArray(data.length);
  const { strength, gamma } = params;
  const useGamma = Math.abs(gamma - 1.0) > 1e-3;

  let clippedLow = 0;
  let clippedHigh = 0;

  for (let p = 0, i = 0; p < n; p++, i += 4) {
    const lVal = laplacian[p];
    const delta = -strength * lVal; // negative center kernel => subtract response

    let r = data[i] + delta;
    let g = data[i + 1] + delta;
    let b = data[i + 2] + delta;

    if (r < 0 || g < 0 || b < 0) clippedLow++;
    if (r > 255 || g > 255 || b > 255) clippedHigh++;

    r = r < 0 ? 0 : r > 255 ? 255 : r;
    g = g < 0 ? 0 : g > 255 ? 255 : g;
    b = b < 0 ? 0 : b > 255 ? 255 : b;

    if (useGamma) {
      r = 255 * Math.pow(r / 255, gamma);
      g = 255 * Math.pow(g / 255, gamma);
      b = 255 * Math.pow(b / 255, gamma);
    }

    out[i] = Math.round(r);
    out[i + 1] = Math.round(g);
    out[i + 2] = Math.round(b);
    out[i + 3] = data[i + 3];

    // Normalized Laplacian visualization (shifted to mid-gray 128)
    const v = Math.max(0, Math.min(255, Math.round(128 + lVal * 1.5)));
    lapVis[i] = v;
    lapVis[i + 1] = v;
    lapVis[i + 2] = v;
    lapVis[i + 3] = 255;
  }

  return {
    sharpenedImageData: new ImageData(out, width, height),
    laplacianMapImageData: new ImageData(lapVis, width, height),
    stats: {
      meanAbsLaplacian: sumAbsL / n,
      maxAbsLaplacian: maxAbsL,
      clippedLowPercent: (clippedLow / n) * 100,
      clippedHighPercent: (clippedHigh / n) * 100,
      totalClippedPercent: ((clippedLow + clippedHigh) / n) * 100,
    },
  };
}
