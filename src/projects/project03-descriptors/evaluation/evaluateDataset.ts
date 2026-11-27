import { DatasetSample, ShapeCategory } from '../processing/dataset';
import { runObjectExtractionPipeline } from '../processing/objectExtraction';
import {
  classifyObjectByDescriptors,
  computeFeatureNormalization,
  ReferenceFeatureEntry,
} from '../classification/classifier';
import { loadImageFromSource } from '../../../utils/image/imageIO';

export const ALL_CATEGORIES: ShapeCategory[] = [
  'circle',
  'square',
  'rectangle',
  'triangle',
  'ellipse',
  'irregular',
];

export interface CategoryMetric {
  category: ShapeCategory;
  support: number;
  precision: number;
  recall: number;
}

export interface EvaluationReport {
  totalSamples: number;
  correctCount: number;
  accuracy: number;
  classificationError: number;
  confusionMatrix: number[][]; // [actualIdx][predIdx]
  categoryMetrics: CategoryMetric[];
  referenceBank: ReferenceFeatureEntry[];
}

/**
 * Builds the reference feature bank from all single-object labeled samples
 * and runs true Leave-One-Out Cross-Validation (LOOCV) using real extracted descriptors.
 */
export async function buildAndEvaluateDataset(
  dataset: DatasetSample[]
): Promise<EvaluationReport> {
  const labeledSamples = dataset.filter((d) => d.category !== 'mixed');
  const referenceBank: ReferenceFeatureEntry[] = [];

  for (const sample of labeledSamples) {
    const loaded = await loadImageFromSource(sample.dataUrl, sample.name, 400);
    const seg = runObjectExtractionPipeline(loaded.imageData, 'otsu', 128, false, 'none', 8, 50);
    if (seg.objects.length > 0) {
      // Primary object (largest)
      const primary = [...seg.objects].sort((a, b) => b.descriptors.area - a.descriptors.area)[0];
      referenceBank.push({
        sampleId: sample.id,
        sampleName: sample.name,
        category: sample.category as ShapeCategory,
        dataUrl: sample.dataUrl,
        descriptors: primary.descriptors,
      });
    }
  }

  const nCats = ALL_CATEGORIES.length;
  const confusionMatrix = Array.from({ length: nCats }, () => new Array(nCats).fill(0));
  let correctCount = 0;

  // Leave-One-Out Cross-Validation
  for (let i = 0; i < referenceBank.length; i++) {
    const target = referenceBank[i];
    const trainRefs = referenceBank.filter((_, idx) => idx !== i);
    const stats = computeFeatureNormalization(trainRefs);
    const res = classifyObjectByDescriptors(target.descriptors, trainRefs, stats);

    const actualIdx = ALL_CATEGORIES.indexOf(target.category);
    const predIdx = ALL_CATEGORIES.indexOf(res.predictedCategory);
    if (actualIdx >= 0 && predIdx >= 0) {
      confusionMatrix[actualIdx][predIdx]++;
    }
    if (res.predictedCategory === target.category) {
      correctCount++;
    }
  }

  const totalSamples = referenceBank.length;
  const accuracy = totalSamples > 0 ? correctCount / totalSamples : 0;
  const classificationError = 1 - accuracy;

  const categoryMetrics: CategoryMetric[] = ALL_CATEGORIES.map((cat, idx) => {
    const tp = confusionMatrix[idx][idx];
    let rowSum = 0;
    let colSum = 0;
    for (let j = 0; j < nCats; j++) {
      rowSum += confusionMatrix[idx][j];
      colSum += confusionMatrix[j][idx];
    }
    return {
      category: cat,
      support: rowSum,
      precision: colSum > 0 ? tp / colSum : 0,
      recall: rowSum > 0 ? tp / rowSum : 0,
    };
  });

  return {
    totalSamples,
    correctCount,
    accuracy,
    classificationError,
    confusionMatrix,
    categoryMetrics,
    referenceBank,
  };
}
