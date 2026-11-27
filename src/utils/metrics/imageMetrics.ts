export interface QualityMetrics {
  mse: number;
  psnr: number | null; // null represents Infinity (identical images)
  ssim: number;
}

/**
 * Computes MSE, PSNR, and global/windowed SSIM on luminance (0..255)
 * between reference and processed ImageData of identical dimensions.
 */
export function computeImageMetrics(
  original: ImageData,
  processed: ImageData
): QualityMetrics {
  const w = original.width;
  const h = original.height;
  const n = w * h;
  const d1 = original.data;
  const d2 = processed.data;

  const y1 = new Float64Array(n);
  const y2 = new Float64Array(n);

  let sumSqErr = 0;
  for (let i = 0, p = 0; p < n; i += 4, p++) {
    const l1 = 0.299 * d1[i] + 0.587 * d1[i + 1] + 0.114 * d1[i + 2];
    const l2 = 0.299 * d2[i] + 0.587 * d2[i + 1] + 0.114 * d2[i + 2];
    y1[p] = l1;
    y2[p] = l2;
    const diff = l1 - l2;
    sumSqErr += diff * diff;
  }

  const mse = sumSqErr / n;
  const psnr = mse === 0 ? null : 10 * Math.log10((255 * 255) / mse);

  // Mean SSIM over 8x8 non-overlapping blocks for fast, accurate local structural comparison
  const C1 = (0.01 * 255) ** 2;
  const C2 = (0.03 * 255) ** 2;
  const blockSize = 8;
  let ssimSum = 0;
  let blockCount = 0;

  for (let by = 0; by + blockSize <= h; by += blockSize) {
    for (let bx = 0; bx + blockSize <= w; bx += blockSize) {
      let mu1 = 0;
      let mu2 = 0;
      const count = blockSize * blockSize;

      for (let y = by; y < by + blockSize; y++) {
        const row = y * w;
        for (let x = bx; x < bx + blockSize; x++) {
          mu1 += y1[row + x];
          mu2 += y2[row + x];
        }
      }
      mu1 /= count;
      mu2 /= count;

      let var1 = 0;
      let var2 = 0;
      let cov = 0;
      for (let y = by; y < by + blockSize; y++) {
        const row = y * w;
        for (let x = bx; x < bx + blockSize; x++) {
          const a = y1[row + x] - mu1;
          const b = y2[row + x] - mu2;
          var1 += a * a;
          var2 += b * b;
          cov += a * b;
        }
      }
      var1 /= count - 1;
      var2 /= count - 1;
      cov /= count - 1;

      const num = (2 * mu1 * mu2 + C1) * (2 * cov + C2);
      const den = (mu1 * mu1 + mu2 * mu2 + C1) * (var1 + var2 + C2);
      ssimSum += num / den;
      blockCount++;
    }
  }

  const ssim = blockCount > 0 ? ssimSum / blockCount : 1;
  return { mse, psnr, ssim };
}

export interface HistogramBin {
  intensity: number;
  original: number;
  enhanced: number;
}

export type HistogramChannel = 'gray' | 'r' | 'g' | 'b';

/**
 * Computes 256-bin histograms for original and enhanced ImageData.
 */
export function computeComparisonHistogram(
  original: ImageData,
  enhanced: ImageData,
  channel: HistogramChannel = 'gray'
): HistogramBin[] {
  const origBins = new Uint32Array(256);
  const enhBins = new Uint32Array(256);
  const d1 = original.data;
  const d2 = enhanced.data;

  for (let i = 0; i < d1.length; i += 4) {
    let v1: number;
    let v2: number;
    if (channel === 'r') {
      v1 = d1[i];
      v2 = d2[i];
    } else if (channel === 'g') {
      v1 = d1[i + 1];
      v2 = d2[i + 1];
    } else if (channel === 'b') {
      v1 = d1[i + 2];
      v2 = d2[i + 2];
    } else {
      v1 = Math.round(0.299 * d1[i] + 0.587 * d1[i + 1] + 0.114 * d1[i + 2]);
      v2 = Math.round(0.299 * d2[i] + 0.587 * d2[i + 1] + 0.114 * d2[i + 2]);
    }
    origBins[Math.min(255, Math.max(0, v1))]++;
    enhBins[Math.min(255, Math.max(0, v2))]++;
  }

  const result: HistogramBin[] = new Array(256);
  for (let i = 0; i < 256; i++) {
    result[i] = {
      intensity: i,
      original: origBins[i],
      enhanced: enhBins[i],
    };
  }
  return result;
}
