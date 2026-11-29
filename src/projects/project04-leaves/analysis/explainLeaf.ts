/**
 * Rule-based explanation for leaf segmentation quality and parameter choices.
 */

import type { LeafSegmentationParams, LeafSegmentationResult } from '../processing/leafSegmentation';

export interface ExplanationItem {
  title: string;
  detail: string;
  tone: 'info' | 'positive' | 'warning';
}

export function buildLeafExplanation(
  imageName: string,
  params: LeafSegmentationParams,
  result: LeafSegmentationResult
): ExplanationItem[] {
  const items: ExplanationItem[] = [];

  // Mode explanation
  if (params.mode === 'hsv') {
    items.push({
      title: 'HSV Color-Space Segmentation',
      detail: `Using Hue [${params.hsv.hMin}°–${params.hsv.hMax}°], Saturation [${params.hsv.sMin}–${params.hsv.sMax}%], Value [${params.hsv.vMin}–${params.hsv.vMax}%] to isolate green-channel leaf regions. HSV is preferred because it separates colour information (Hue) from brightness (Value), making it robust to shadows and lighting changes.`,
      tone: 'info',
    });
  } else {
    items.push({
      title: 'Grayscale Thresholding',
      detail: `Using a manual threshold of ${params.grayThreshold} to binarise the image. Pixels below this value are classified as leaf (foreground). Grayscale thresholding is simpler but cannot distinguish green leaves from other dark objects.`,
      tone: 'info',
    });
  }

  // Coverage analysis
  if (result.coveragePercent < 5) {
    items.push({
      title: 'Very Low Leaf Coverage Detected',
      detail: `Only ${result.coveragePercent.toFixed(1)}% of pixels are classified as leaf. This may indicate the thresholds are too strict or the image contains very few leaf pixels. Try widening the HSV range or lowering the grayscale threshold.`,
      tone: 'warning',
    });
  } else if (result.coveragePercent > 85) {
    items.push({
      title: 'Very High Coverage — Possible Over-Segmentation',
      detail: `${result.coveragePercent.toFixed(1)}% of the image is classified as leaf. This may include background regions. Consider narrowing the HSV hue range or increasing the saturation minimum to reduce false positives.`,
      tone: 'warning',
    });
  } else {
    items.push({
      title: 'Reasonable Leaf Coverage',
      detail: `${result.coveragePercent.toFixed(1)}% of the image is classified as leaf (${result.foregroundPixels.toLocaleString()} of ${result.totalPixels.toLocaleString()} pixels). This coverage is within a typical range for leaf-on-background images.`,
      tone: 'positive',
    });
  }

  // Morphological cleaning
  if (params.morphClean) {
    items.push({
      title: 'Noise Removal Active',
      detail: 'A 3×3 morphological opening (erosion → dilation) is applied to the binary mask to remove small noise specks while preserving the overall leaf shape. Disable this if fine leaf edges matter more than noise removal.',
      tone: 'positive',
    });
  } else {
    items.push({
      title: 'Morphological Cleaning Disabled',
      detail: 'No post-processing is applied to the binary mask. This preserves all fine details but may include small noise pixels. Enable cleaning to remove isolated specks.',
      tone: 'info',
    });
  }

  // Calibration
  if (params.calibration > 0 && result.physicalAreaMm2 !== null) {
    items.push({
      title: 'Physical Area Estimation',
      detail: `With a calibration of ${params.calibration} px/mm, the estimated physical leaf area is ${result.physicalAreaMm2.toFixed(2)} mm² (${(result.physicalAreaMm2 / 100).toFixed(2)} cm²). Accuracy depends on the camera being perpendicular to the leaf plane and the calibration value being correct.`,
      tone: 'info',
    });
  }

  // Image-specific guidance
  if (imageName.toLowerCase().includes('soil') || imageName.toLowerCase().includes('hard')) {
    items.push({
      title: 'Challenging Background Detected',
      detail: 'Brown/soil backgrounds can partially overlap with yellowing leaf hues. If you see brown patches in the mask, narrow the hue range (e.g., 50°–130°) or increase the saturation minimum to exclude desaturated soil tones.',
      tone: 'warning',
    });
  }

  return items;
}
