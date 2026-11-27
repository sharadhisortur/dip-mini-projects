import { ShapeCategory } from '../processing/dataset';
import { GeometricalDescriptors } from '../processing/objectExtraction';

export interface ReferenceFeatureEntry {
  sampleId: string;
  sampleName: string;
  category: ShapeCategory;
  dataUrl: string;
  descriptors: GeometricalDescriptors;
}

export interface FeatureStats {
  means: [number, number, number, number];
  stds: [number, number, number, number];
}

export interface ClassificationResult {
  predictedCategory: ShapeCategory;
  closestMatch: ReferenceFeatureEntry;
  normalizedDistance: number;
  uncertain: boolean;
  uncertaintyReason: string | null;
  featureDiffs: Array<{
    feature: string;
    objectVal: number;
    referenceVal: number;
    diff: number;
  }>;
  explanation: string[];
}

function toFeatureVector(d: GeometricalDescriptors): [number, number, number, number] {
  return [d.circularity, d.compactness, d.rectangularity, d.aspectRatio];
}

export function computeFeatureNormalization(refs: ReferenceFeatureEntry[]): FeatureStats {
  const k = 4;
  const n = Math.max(1, refs.length);
  const means: [number, number, number, number] = [0, 0, 0, 0];
  const stds: [number, number, number, number] = [1, 1, 1, 1];

  for (const r of refs) {
    const v = toFeatureVector(r.descriptors);
    for (let i = 0; i < k; i++) means[i] += v[i];
  }
  for (let i = 0; i < k; i++) means[i] /= n;

  const vars = [0, 0, 0, 0];
  for (const r of refs) {
    const v = toFeatureVector(r.descriptors);
    for (let i = 0; i < k; i++) {
      const diff = v[i] - means[i];
      vars[i] += diff * diff;
    }
  }
  for (let i = 0; i < k; i++) {
    stds[i] = Math.sqrt(vars[i] / n) || 1;
  }

  return { means, stds };
}

export function classifyObjectByDescriptors(
  descriptors: GeometricalDescriptors,
  references: ReferenceFeatureEntry[],
  stats: FeatureStats
): ClassificationResult {
  const vec = toFeatureVector(descriptors);

  let bestEntry = references[0];
  let bestDist = Infinity;

  for (const ref of references) {
    const rv = toFeatureVector(ref.descriptors);
    let sq = 0;
    for (let i = 0; i < 4; i++) {
      const z1 = (vec[i] - stats.means[i]) / stats.stds[i];
      const z2 = (rv[i] - stats.means[i]) / stats.stds[i];
      sq += (z1 - z2) * (z1 - z2);
    }
    const dist = Math.sqrt(sq);
    if (dist < bestDist) {
      bestDist = dist;
      bestEntry = ref;
    }
  }

  const uncertain = descriptors.area < 80 || bestDist > 2.2;
  let uncertaintyReason: string | null = null;
  if (descriptors.area < 80) {
    uncertaintyReason = `Small region (${descriptors.area} px): discretization noise makes perimeter/circularity unreliable.`;
  } else if (bestDist > 2.2) {
    uncertaintyReason = `High normalized feature distance (${bestDist.toFixed(2)}): shape may lie outside the reference categories or suffer from segmentation/overlap distortion.`;
  }

  const featureDiffs = [
    {
      feature: 'Circularity',
      objectVal: descriptors.circularity,
      referenceVal: bestEntry.descriptors.circularity,
      diff: descriptors.circularity - bestEntry.descriptors.circularity,
    },
    {
      feature: 'Compactness',
      objectVal: descriptors.compactness,
      referenceVal: bestEntry.descriptors.compactness,
      diff: descriptors.compactness - bestEntry.descriptors.compactness,
    },
    {
      feature: 'Rectangularity',
      objectVal: descriptors.rectangularity,
      referenceVal: bestEntry.descriptors.rectangularity,
      diff: descriptors.rectangularity - bestEntry.descriptors.rectangularity,
    },
    {
      feature: 'Aspect Ratio',
      objectVal: descriptors.aspectRatio,
      referenceVal: bestEntry.descriptors.aspectRatio,
      diff: descriptors.aspectRatio - bestEntry.descriptors.aspectRatio,
    },
  ];

  const explanation: string[] = [
    `Matched "${bestEntry.sampleName}" (${bestEntry.category}) with z-score normalized Euclidean distance d = ${bestDist.toFixed(3)} across scale-invariant descriptors.`,
    `Circularity = ${descriptors.circularity.toFixed(3)} (1.0 ≈ ideal circle; lower values indicate elongation or concave corners) and Compactness = P²/A = ${descriptors.compactness.toFixed(2)}.`,
    `Rectangularity = ${descriptors.rectangularity.toFixed(3)} (1.0 ≈ axis-aligned rectangle/square) with Bounding-Box Aspect Ratio = ${descriptors.aspectRatio.toFixed(3)}.`,
    `Area (${descriptors.area.toLocaleString()} px) is excluded from nearest-neighbour distance so large/small objects of the same shape still match reliably.`,
  ];

  return {
    predictedCategory: bestEntry.category,
    closestMatch: bestEntry,
    normalizedDistance: bestDist,
    uncertain,
    uncertaintyReason,
    featureDiffs,
    explanation,
  };
}
