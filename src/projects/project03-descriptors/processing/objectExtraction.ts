import {
  buildStructuringElement,
  closingBinary,
  ConnectivityType,
  dilateBinary,
  erodeBinary,
  labelConnectedComponents,
  preprocessToBinary,
  ThresholdMethod,
} from '../../project02-morphology/processing/morphology';

export type OptionalMorphOp = 'none' | 'erosion' | 'dilation' | 'opening' | 'closing';

export interface GeometricalDescriptors {
  area: number;
  perimeter: number;
  compactness: number;    // P^2 / A
  circularity: number;    // 4 * pi * A / P^2
  rectangularity: number; // A / (bboxW * bboxH)
  aspectRatio: number;    // min(w, h) / max(w, h)
}

export interface DetectedObject {
  id: number;
  bbox: { x: number; y: number; width: number; height: number };
  centroid: { x: number; y: number };
  contour: Array<[number, number]>;
  cropDataUrl: string;
  descriptors: GeometricalDescriptors;
}

export interface SegmentationPipelineResult {
  grayscaleImageData: ImageData;
  binaryImageData: ImageData;
  morphologyImageData: ImageData;
  finalMask: Uint8Array;
  usedThreshold: number;
  objects: DetectedObject[];
}

/**
 * Applies optional 3x3 disk morphology operation to clean segmentation masks.
 */
export function applyOptionalMorphology(
  mask: Uint8Array,
  width: number,
  height: number,
  op: OptionalMorphOp
): Uint8Array {
  if (op === 'none') return mask;
  const se = buildStructuringElement('disk', 3);
  if (op === 'dilation') return dilateBinary(mask, width, height, se);
  if (op === 'erosion') return erodeBinary(mask, width, height, se);
  if (op === 'closing') return closingBinary(mask, width, height, se);
  // opening = erosion followed by dilation
  const eroded = erodeBinary(mask, width, height, se);
  return dilateBinary(eroded, width, height, se);
}

/**
 * Traces ordered outer boundary contour using Moore-Neighbor tracing
 * and computes boundary perimeter (orthogonal step = 1, diagonal step = sqrt(2)).
 */
function traceContourAndPerimeter(
  labels: Int32Array,
  width: number,
  height: number,
  objId: number,
  startX: number,
  startY: number
): { contour: Array<[number, number]>; perimeter: number } {
  // 8-neighbors clockwise starting from West
  const dirs: Array<[number, number]> = [
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
  ];

  const contour: Array<[number, number]> = [[startX, startY]];
  let cx = startX;
  let cy = startY;
  let backtrackDir = 0; // entered from West
  const maxSteps = width * height * 2;
  let steps = 0;

  while (steps < maxSteps) {
    steps++;
    let found = false;
    for (let k = 0; k < 8; k++) {
      const idx = (backtrackDir + k) % 8;
      const nx = cx + dirs[idx][0];
      const ny = cy + dirs[idx][1];
      if (nx >= 0 && nx < width && ny >= 0 && ny < height && labels[ny * width + nx] === objId) {
        // Next backtrack starts from opposite+1 of where we came from
        backtrackDir = (idx + 5) % 8;
        if (nx === startX && ny === startY && contour.length > 2) {
          found = false;
          steps = maxSteps; // close loop
          break;
        }
        contour.push([nx, ny]);
        cx = nx;
        cy = ny;
        found = true;
        break;
      }
    }
    if (!found) break;
  }

  let perimeter = 0;
  if (contour.length === 1) {
    perimeter = 4; // single isolated pixel
  } else {
    for (let i = 0; i < contour.length; i++) {
      const p1 = contour[i];
      const p2 = contour[(i + 1) % contour.length];
      const dx = Math.abs(p2[0] - p1[0]);
      const dy = Math.abs(p2[1] - p1[1]);
      perimeter += dx === 1 && dy === 1 ? Math.SQRT2 : dx + dy > 0 ? 1 : 0;
    }
  }

  return { contour, perimeter: Math.max(perimeter, 1) };
}

function cropObjectDataUrl(
  source: ImageData,
  labels: Int32Array,
  objId: number,
  bbox: { x: number; y: number; width: number; height: number }
): string {
  const pad = 6;
  const sx = Math.max(0, bbox.x - pad);
  const sy = Math.max(0, bbox.y - pad);
  const ex = Math.min(source.width, bbox.x + bbox.width + pad);
  const ey = Math.min(source.height, bbox.y + bbox.height + pad);
  const cw = Math.max(1, ex - sx);
  const ch = Math.max(1, ey - sy);

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const out = ctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const gx = sx + x;
      const gy = sy + y;
      const gIdx = gy * source.width + gx;
      const oIdx = (y * cw + x) * 4;
      if (labels[gIdx] === objId) {
        out.data[oIdx] = source.data[gIdx * 4];
        out.data[oIdx + 1] = source.data[gIdx * 4 + 1];
        out.data[oIdx + 2] = source.data[gIdx * 4 + 2];
        out.data[oIdx + 3] = 255;
      } else {
        out.data[oIdx] = 11;
        out.data[oIdx + 1] = 17;
        out.data[oIdx + 2] = 32;
        out.data[oIdx + 3] = 255;
      }
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL('image/png');
}

export function runObjectExtractionPipeline(
  source: ImageData,
  thresholdMethod: ThresholdMethod,
  manualThreshold: number,
  invert: boolean,
  morphOp: OptionalMorphOp,
  connectivity: ConnectivityType,
  minObjectSize: number
): SegmentationPipelineResult {
  const { width, height } = source;
  const prep = preprocessToBinary(source, thresholdMethod, manualThreshold, invert);
  const finalMask = applyOptionalMorphology(prep.binaryMask, width, height, morphOp);

  const morphOut = new Uint8ClampedArray(width * height * 4);
  for (let p = 0, i = 0; p < finalMask.length; p++, i += 4) {
    const v = finalMask[p] ? 255 : 0;
    morphOut[i] = v;
    morphOut[i + 1] = v;
    morphOut[i + 2] = v;
    morphOut[i + 3] = 255;
  }
  const morphologyImageData = new ImageData(morphOut, width, height);

  const comp = labelConnectedComponents(finalMask, width, height, connectivity, 1);

  interface Acc {
    area: number;
    sumX: number;
    sumY: number;
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    firstX: number;
    firstY: number;
  }

  const accMap = new Map<number, Acc>();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const id = comp.labels[y * width + x];
      if (id === 0) continue;
      let acc = accMap.get(id);
      if (!acc) {
        acc = {
          area: 0,
          sumX: 0,
          sumY: 0,
          minX: x,
          minY: y,
          maxX: x,
          maxY: y,
          firstX: x,
          firstY: y,
        };
        accMap.set(id, acc);
      }
      acc.area++;
      acc.sumX += x;
      acc.sumY += y;
      if (x < acc.minX) acc.minX = x;
      if (y < acc.minY) acc.minY = y;
      if (x > acc.maxX) acc.maxX = x;
      if (y > acc.maxY) acc.maxY = y;
    }
  }

  const objects: DetectedObject[] = [];
  let nextDisplayId = 1;

  for (const [rawId, acc] of accMap.entries()) {
    if (acc.area < minObjectSize) continue;

    const bbox = {
      x: acc.minX,
      y: acc.minY,
      width: acc.maxX - acc.minX + 1,
      height: acc.maxY - acc.minY + 1,
    };
    const centroid = {
      x: acc.sumX / acc.area,
      y: acc.sumY / acc.area,
    };

    const { contour, perimeter } = traceContourAndPerimeter(
      comp.labels,
      width,
      height,
      rawId,
      acc.firstX,
      acc.firstY
    );

    const compactness = (perimeter * perimeter) / acc.area;
    const circularity = Math.min(1.05, (4 * Math.PI * acc.area) / (perimeter * perimeter));
    const bboxArea = Math.max(1, bbox.width * bbox.height);
    const rectangularity = acc.area / bboxArea;
    const aspectRatio = Math.min(bbox.width, bbox.height) / Math.max(bbox.width, bbox.height);

    const cropDataUrl = cropObjectDataUrl(source, comp.labels, rawId, bbox);

    objects.push({
      id: nextDisplayId++,
      bbox,
      centroid,
      contour,
      cropDataUrl,
      descriptors: {
        area: acc.area,
        perimeter,
        compactness,
        circularity,
        rectangularity,
        aspectRatio,
      },
    });
  }

  return {
    grayscaleImageData: prep.grayscaleImageData,
    binaryImageData: prep.binaryImageData,
    morphologyImageData,
    finalMask,
    usedThreshold: prep.usedThreshold,
    objects,
  };
}
