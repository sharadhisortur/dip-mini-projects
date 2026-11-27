import { LaplacianParams, LaplacianStats } from '../processing/laplacian';
import { QualityMetrics } from '../../../utils/metrics/imageMetrics';

export interface ExplanationPoint {
  title: string;
  detail: string;
  tone: 'info' | 'warning' | 'positive';
}

export function buildLaplacianExplanation(
  imageName: string,
  params: LaplacianParams,
  stats: LaplacianStats,
  metrics: QualityMetrics
): ExplanationPoint[] {
  const points: ExplanationPoint[] = [];

  // 1. Kernel & edge response
  const is8 = params.kernel === '8-neighbour';
  points.push({
    title: is8 ? '8-Neighbour Isotropic Response' : '4-Neighbour Axial Response',
    detail: is8
      ? `The 8-neighbour kernel (center -8) includes diagonal neighbors, giving stronger edge responses on "${imageName}" (mean |∇²f| = ${stats.meanAbsLaplacian.toFixed(2)}).`
      : `The 4-neighbour kernel (center -4) responds primarily to horizontal and vertical edges on "${imageName}" (mean |∇²f| = ${stats.meanAbsLaplacian.toFixed(2)}), preserving smoother diagonal transitions.`,
    tone: 'info',
  });

  // 2. Detail gain vs over-sharpening
  if (params.strength === 0) {
    points.push({
      title: 'Zero Sharpening Strength (c = 0)',
      detail: 'No Laplacian response is being added. The output matches the original image (aside from any gamma adjustment).',
      tone: 'info',
    });
  } else if (params.strength > 1.8) {
    points.push({
      title: 'High Sharpening Strength — Halo & Noise Risk',
      detail: `At strength c = ${params.strength.toFixed(2)}, high-frequency components are strongly amplified. On smooth regions or noisy textures, this can produce bright/dark edge halos and amplify micro-noise.`,
      tone: 'warning',
    });
  } else {
    points.push({
      title: 'Balanced Detail Gain',
      detail: `At strength c = ${params.strength.toFixed(2)}, edges and fine details are crispened by subtracting ${params.strength.toFixed(2)} × ∇²f from the original intensities without severe haloing.`,
      tone: 'positive',
    });
  }

  // 3. Clipping analysis
  if (stats.totalClippedPercent > 2.5) {
    points.push({
      title: `Significant Intensity Clipping (${stats.totalClippedPercent.toFixed(2)}% pixels)`,
      detail: `${stats.clippedLowPercent.toFixed(2)}% of pixels clamped at 0 and ${stats.clippedHighPercent.toFixed(2)}% clamped at 255. Clipping discards highlight/shadow detail near strong edges.`,
      tone: 'warning',
    });
  } else {
    points.push({
      title: `Minimal Clipping (${stats.totalClippedPercent.toFixed(2)}% pixels)`,
      detail: `Almost all sharpened intensities remain within the valid [0, 255] dynamic range, preserving tonal detail.`,
      tone: 'positive',
    });
  }

  // 4. Gamma note if active
  if (Math.abs(params.gamma - 1.0) > 0.01) {
    points.push({
      title: `Gamma Correction Active (γ = ${params.gamma.toFixed(2)})`,
      detail:
        params.gamma < 1
          ? 'γ < 1 brightens mid-tones and shadow regions, which can reveal dark-area details while shifting the histogram rightward.'
          : 'γ > 1 darkens mid-tones and compresses shadows, increasing perceived contrast while shifting the histogram leftward.',
      tone: 'info',
    });
  }

  // 5. Honest metric interpretation
  points.push({
    title: 'Honest Metric Interpretation (MSE, PSNR, SSIM)',
    detail:
      metrics.mse === 0
        ? 'MSE = 0 and SSIM = 1.000 because the output is identical to the reference.'
        : `MSE = ${metrics.mse.toFixed(2)}, PSNR = ${metrics.psnr !== null ? metrics.psnr.toFixed(2) + ' dB' : '∞'}, SSIM = ${metrics.ssim.toFixed(4)}. Because full-reference metrics measure deviation from the original image, sharpening naturally increases MSE and lowers PSNR—this does NOT mean visual quality worsened.`,
    tone: 'info',
  });

  return points;
}
