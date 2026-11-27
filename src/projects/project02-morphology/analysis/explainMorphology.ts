import { SEShape, SESize, ConnectivityType, ThresholdMethod } from '../processing/morphology';
import { MorphComparisonMetrics } from './morphMetrics';

export interface MorphExplanationItem {
  title: string;
  detail: string;
  tone: 'info' | 'warning' | 'positive';
}

export function buildMorphExplanation(
  imageName: string,
  seShape: SEShape,
  seSize: SESize,
  connectivity: ConnectivityType,
  thresholdMethod: ThresholdMethod,
  usedThreshold: number,
  invert: boolean,
  iterations: number,
  metrics: MorphComparisonMetrics
): MorphExplanationItem[] {
  const items: MorphExplanationItem[] = [];

  // 1. Thresholding & polarity
  items.push({
    title: `Segmentation (${thresholdMethod === 'otsu' ? "Otsu's Auto" : 'Manual'} T = ${usedThreshold}${invert ? ', Inverted' : ''})`,
    detail: `"${imageName}" produced ${metrics.original.objectCount} foreground object(s) and ${metrics.original.holeCount} enclosed hole(s) under ${connectivity}-connectivity (${metrics.original.foregroundPercent.toFixed(1)}% foreground area).`,
    tone: metrics.original.holeCount > 0 ? 'info' : 'warning',
  });

  // 2. Region filling behavior
  if (metrics.original.holeCount === 0) {
    items.push({
      title: 'Region Filling: No Enclosed Holes Detected',
      detail: 'All background pixels are connected to the image border, so iterative reconstruction X(k+1) = (X(k) ⊕ B) ∩ Aᶜ left the mask unchanged.',
      tone: 'info',
    });
  } else {
    items.push({
      title: `Region Filling: ${metrics.original.holeCount - metrics.filled.holeCount} of ${metrics.original.holeCount} Holes Filled (${iterations} iterations)`,
      detail: `Iterative morphological reconstruction added ${metrics.filledPixelsAdded.toLocaleString()} pixels (+${metrics.filledAreaIncreasePercent.toFixed(2)}% area) inside enclosed holes while preserving the external boundary and object count (${metrics.filled.objectCount}).`,
      tone: 'positive',
    });
  }

  // 3. Closing behavior
  const closedHolesFilled = metrics.original.holeCount - metrics.closed.holeCount;
  const mergedObjects = metrics.original.objectCount - metrics.closed.objectCount;
  items.push({
    title: `Morphological Closing (${seSize}×${seSize} ${seShape})`,
    detail:
      `Closing = (A ⊕ B) ⊖ B filled ${Math.max(0, closedHolesFilled)} small hole(s) and changed foreground by ${metrics.closedPixelsAdded >= 0 ? '+' : ''}${metrics.closedPixelsAdded.toLocaleString()} pixels.` +
      (mergedObjects > 0
        ? ` Note: ${mergedObjects} nearby object(s) merged because the ${seSize}×${seSize} structuring element bridged narrow gaps.`
        : ' Larger holes wider than the structuring element diameter remain open because closing only fills cavities smaller than B.'),
    tone: mergedObjects > 0 ? 'warning' : 'info',
  });

  // 4. Structuring element insight
  items.push({
    title: `Structuring Element Choice: ${seSize}×${seSize} ${seShape}`,
    detail:
      seShape === 'disk'
        ? 'A disk SE gives isotropic boundary smoothing without introducing sharp corners.'
        : seShape === 'cross'
        ? 'A cross (4-connected) SE is gentler than a square, preserving diagonal corners and reducing unintended object merging.'
        : 'A square SE has the largest footprint per size, filling slightly larger gaps but also squaring off curved boundaries.',
    tone: 'info',
  });

  return items;
}
