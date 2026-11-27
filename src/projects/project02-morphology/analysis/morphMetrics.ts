import {
  ConnectivityType,
  labelConnectedComponents,
} from '../processing/morphology';

export interface MaskStats {
  foregroundCount: number;
  objectCount: number;
  holeCount: number;
  foregroundPercent: number;
}

export interface MorphComparisonMetrics {
  original: MaskStats;
  filled: MaskStats;
  closed: MaskStats;
  filledPixelsAdded: number;
  filledAreaIncreasePercent: number;
  closedPixelsAdded: number; // net change (can be positive or negative if erosion trims)
  closedAreaChangePercent: number;
}

export function analyzeBinaryMask(
  mask: Uint8Array,
  width: number,
  height: number,
  connectivity: ConnectivityType
): MaskStats {
  let fg = 0;
  for (let i = 0; i < mask.length; i++) fg += mask[i];

  const fgComp = labelConnectedComponents(mask, width, height, connectivity, 1);
  const bgComp = labelConnectedComponents(mask, width, height, connectivity === 8 ? 4 : 8, 0);

  let holeCount = 0;
  for (let c = 1; c <= bgComp.count; c++) {
    if (!bgComp.touchesBorder[c]) holeCount++;
  }

  return {
    foregroundCount: fg,
    objectCount: fgComp.count,
    holeCount,
    foregroundPercent: (fg / mask.length) * 100,
  };
}

export function computeMorphComparisonMetrics(
  originalMask: Uint8Array,
  filledMask: Uint8Array,
  closedMask: Uint8Array,
  width: number,
  height: number,
  connectivity: ConnectivityType
): MorphComparisonMetrics {
  const original = analyzeBinaryMask(originalMask, width, height, connectivity);
  const filled = analyzeBinaryMask(filledMask, width, height, connectivity);
  const closed = analyzeBinaryMask(closedMask, width, height, connectivity);

  const filledPixelsAdded = filled.foregroundCount - original.foregroundCount;
  const filledAreaIncreasePercent =
    original.foregroundCount > 0 ? (filledPixelsAdded / original.foregroundCount) * 100 : 0;

  const closedPixelsAdded = closed.foregroundCount - original.foregroundCount;
  const closedAreaChangePercent =
    original.foregroundCount > 0 ? (closedPixelsAdded / original.foregroundCount) * 100 : 0;

  return {
    original,
    filled,
    closed,
    filledPixelsAdded,
    filledAreaIncreasePercent,
    closedPixelsAdded,
    closedAreaChangePercent,
  };
}
