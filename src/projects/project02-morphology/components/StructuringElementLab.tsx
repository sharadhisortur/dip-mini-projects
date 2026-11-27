import { useMemo } from 'react';
import { Grid } from 'lucide-react';
import {
  buildStructuringElement,
  closingBinary,
  ConnectivityType,
  maskToImageData,
  SEShape,
  SESize,
} from '../processing/morphology';
import { analyzeBinaryMask } from '../analysis/morphMetrics';
import { imageDataToDataUrl } from '../../../utils/image/imageIO';

interface StructuringElementLabProps {
  binaryMask: Uint8Array;
  width: number;
  height: number;
  activeShape: SEShape;
  activeSize: SESize;
  connectivity: ConnectivityType;
  baseObjectCount: number;
  baseHoleCount: number;
  baseForegroundCount: number;
}

const SIZES: SESize[] = [3, 5, 7];
const SHAPES: SEShape[] = ['square', 'disk', 'cross'];

export default function StructuringElementLab({
  binaryMask,
  width,
  height,
  activeShape,
  activeSize,
  connectivity,
  baseObjectCount,
  baseHoleCount,
  baseForegroundCount,
}: StructuringElementLabProps) {
  const sizeExperiments = useMemo(() => {
    return SIZES.map((sz) => {
      const se = buildStructuringElement(activeShape, sz);
      const closed = closingBinary(binaryMask, width, height, se);
      const stats = analyzeBinaryMask(closed, width, height, connectivity);
      const url = imageDataToDataUrl(maskToImageData(closed, width, height));
      return {
        size: sz,
        url,
        stats,
        deltaPixels: stats.foregroundCount - baseForegroundCount,
        holesFilled: Math.max(0, baseHoleCount - stats.holeCount),
        merged: Math.max(0, baseObjectCount - stats.objectCount),
      };
    });
  }, [binaryMask, width, height, activeShape, connectivity, baseForegroundCount, baseHoleCount, baseObjectCount]);

  const shapeExperiments = useMemo(() => {
    return SHAPES.map((sh) => {
      const se = buildStructuringElement(sh, activeSize);
      const closed = closingBinary(binaryMask, width, height, se);
      const stats = analyzeBinaryMask(closed, width, height, connectivity);
      const url = imageDataToDataUrl(maskToImageData(closed, width, height));
      return {
        shape: sh,
        url,
        stats,
        deltaPixels: stats.foregroundCount - baseForegroundCount,
        holesFilled: Math.max(0, baseHoleCount - stats.holeCount),
        merged: Math.max(0, baseObjectCount - stats.objectCount),
      };
    });
  }, [binaryMask, width, height, activeSize, connectivity, baseForegroundCount, baseHoleCount, baseObjectCount]);

  return (
    <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-6 space-y-6">
      <div className="flex items-center gap-2.5">
        <Grid size={18} className="text-violet-400" />
        <div>
          <h2 className="text-white font-semibold text-sm">Structuring Element Lab (Fair Controlled Comparison)</h2>
          <p className="text-xs text-slate-500">
            Comparing morphological closing across 3 sizes and 3 shapes using identical preprocessing settings
          </p>
        </div>
      </div>

      {/* Size Comparison at Fixed Shape */}
      <div>
        <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
          Size Comparison — Fixed Shape: <span className="text-violet-400">{activeShape}</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sizeExperiments.map((exp) => (
            <div
              key={exp.size}
              className={`rounded-xl border p-3.5 bg-graphite-900/70 ${
                exp.size === activeSize ? 'border-violet-500/60' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-semibold text-white">
                  {exp.size}×{exp.size} {activeShape}
                </span>
                {exp.size === activeSize && (
                  <span className="text-[10px] font-mono text-violet-300 bg-violet-500/15 px-2 py-0.5 rounded">
                    Selected
                  </span>
                )}
              </div>
              <div className="h-36 rounded-lg bg-black overflow-hidden border border-slate-800 flex items-center justify-center mb-3">
                <img src={exp.url} alt={`${exp.size}x${exp.size}`} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                <div className="rounded bg-graphite-800 p-1.5">
                  <div className="text-slate-500 text-[9px]">ADDED PX</div>
                  <div className="text-slate-200">{exp.deltaPixels >= 0 ? `+${exp.deltaPixels}` : exp.deltaPixels}</div>
                </div>
                <div className="rounded bg-graphite-800 p-1.5">
                  <div className="text-slate-500 text-[9px]">HOLES LEFT</div>
                  <div className="text-cyan-400">{exp.stats.holeCount}</div>
                </div>
                <div className="rounded bg-graphite-800 p-1.5">
                  <div className="text-slate-500 text-[9px]">OBJECTS</div>
                  <div className={exp.merged > 0 ? 'text-amber-400' : 'text-emerald-400'}>
                    {exp.stats.objectCount}
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] text-slate-400 leading-relaxed">
                {exp.holesFilled > 0
                  ? `Filled ${exp.holesFilled} small hole(s). `
                  : 'Too small to fill remaining holes. '}
                {exp.merged > 0
                  ? `Merged ${exp.merged} object(s) by bridging narrow gaps.`
                  : 'Preserved object separation.'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Shape Comparison at Fixed Size */}
      <div>
        <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
          Shape Comparison — Fixed Size: <span className="text-violet-400">{activeSize}×{activeSize}</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {shapeExperiments.map((exp) => (
            <div
              key={exp.shape}
              className={`rounded-xl border p-3.5 bg-graphite-900/70 ${
                exp.shape === activeShape ? 'border-violet-500/60' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-semibold text-white capitalize">
                  {exp.shape} ({activeSize}×{activeSize})
                </span>
                {exp.shape === activeShape && (
                  <span className="text-[10px] font-mono text-violet-300 bg-violet-500/15 px-2 py-0.5 rounded">
                    Selected
                  </span>
                )}
              </div>
              <div className="h-36 rounded-lg bg-black overflow-hidden border border-slate-800 flex items-center justify-center mb-3">
                <img src={exp.url} alt={exp.shape} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                <div className="rounded bg-graphite-800 p-1.5">
                  <div className="text-slate-500 text-[9px]">ADDED PX</div>
                  <div className="text-slate-200">{exp.deltaPixels >= 0 ? `+${exp.deltaPixels}` : exp.deltaPixels}</div>
                </div>
                <div className="rounded bg-graphite-800 p-1.5">
                  <div className="text-slate-500 text-[9px]">HOLES LEFT</div>
                  <div className="text-cyan-400">{exp.stats.holeCount}</div>
                </div>
                <div className="rounded bg-graphite-800 p-1.5">
                  <div className="text-slate-500 text-[9px]">OBJECTS</div>
                  <div className={exp.merged > 0 ? 'text-amber-400' : 'text-emerald-400'}>
                    {exp.stats.objectCount}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
