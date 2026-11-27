import { useState } from 'react';
import { Columns, SlidersHorizontal, Download, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { downloadDataUrl } from '../../utils/image/imageIO';

interface ImageComparisonProps {
  originalUrl: string;
  enhancedUrl: string;
  originalLabel?: string;
  enhancedLabel?: string;
  downloadFilename?: string;
  width?: number;
  height?: number;
}

export default function ImageComparison({
  originalUrl,
  enhancedUrl,
  originalLabel = 'Original',
  enhancedLabel = 'Enhanced',
  downloadFilename = 'enhanced-output.png',
  width,
  height,
}: ImageComparisonProps) {
  const [mode, setMode] = useState<'side-by-side' | 'slider'>('side-by-side');
  const [sliderPos, setSliderPos] = useState(50);
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)));
  const handleFit = () => setZoom(1);

  return (
    <div className="rounded-2xl border border-slate-800 bg-graphite-800 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-graphite-700/70">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'side-by-side'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Columns size={13} /> Side-by-Side
          </button>
          <button
            onClick={() => setMode('slider')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'slider'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <SlidersHorizontal size={13} /> Before / After Slider
          </button>
        </div>

        <div className="flex items-center gap-2">
          {width && height && (
            <span className="hidden sm:inline-block font-mono text-[11px] text-slate-500 mr-2">
              {width} × {height} px
            </span>
          )}
          <div className="inline-flex items-center rounded-lg border border-slate-700 bg-graphite-900/70 p-0.5">
            <button onClick={handleZoomOut} title="Zoom out" className="p-1.5 text-slate-400 hover:text-white transition-colors">
              <ZoomOut size={13} />
            </button>
            <span className="px-2 font-mono text-[11px] text-slate-300 min-w-[46px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button onClick={handleZoomIn} title="Zoom in" className="p-1.5 text-slate-400 hover:text-white transition-colors">
              <ZoomIn size={13} />
            </button>
            <button onClick={handleFit} title="Reset zoom" className="p-1.5 text-slate-400 hover:text-white transition-colors border-l border-slate-700">
              <Maximize2 size={13} />
            </button>
          </div>

          <button
            onClick={() => downloadDataUrl(enhancedUrl, downloadFilename)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-medium transition-colors"
          >
            <Download size={13} /> Download
          </button>
        </div>
      </div>

      {/* Viewport */}
      {mode === 'side-by-side' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          <div className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">{originalLabel}</span>
              <span className="text-[11px] font-mono text-slate-600">Reference</span>
            </div>
            <div className="relative overflow-auto rounded-xl bg-graphite-900 border border-slate-800/80 flex items-center justify-center min-h-[260px] max-h-[420px]">
              <img
                src={originalUrl}
                alt={originalLabel}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                className="max-w-full max-h-[380px] object-contain transition-transform duration-150"
              />
            </div>
          </div>

          <div className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-blue-400">{enhancedLabel}</span>
              <span className="text-[11px] font-mono text-slate-600">Processed</span>
            </div>
            <div className="relative overflow-auto rounded-xl bg-graphite-900 border border-slate-800/80 flex items-center justify-center min-h-[260px] max-h-[420px]">
              <img
                src={enhancedUrl}
                alt={enhancedLabel}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                className="max-w-full max-h-[380px] object-contain transition-transform duration-150"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <div className="relative overflow-hidden rounded-xl bg-graphite-900 border border-slate-800 flex items-center justify-center min-h-[300px] max-h-[460px] select-none">
            <div
              className="relative inline-block"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            >
              {/* Enhanced (full underneath) */}
              <img
                src={enhancedUrl}
                alt={enhancedLabel}
                className="block max-w-full max-h-[420px] object-contain pointer-events-none"
              />
              {/* Original (clipped on left) */}
              <div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <img
                  src={originalUrl}
                  alt={originalLabel}
                  className="block max-w-full max-h-[420px] object-contain"
                />
              </div>
              {/* Divider line */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-graphite-900 border-2 border-cyan-400 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                </div>
              </div>
            </div>

            {/* Labels */}
            <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-graphite-900/85 border border-slate-700 font-mono text-[10px] text-slate-300">
              {originalLabel}
            </span>
            <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-graphite-900/85 border border-blue-500/40 font-mono text-[10px] text-blue-300">
              {enhancedLabel}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span className="font-mono text-[11px] text-slate-500">{originalLabel}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="flex-1 accent-cyan-400 cursor-pointer"
            />
            <span className="font-mono text-[11px] text-blue-400">{enhancedLabel}</span>
          </div>
        </div>
      )}
    </div>
  );
}
