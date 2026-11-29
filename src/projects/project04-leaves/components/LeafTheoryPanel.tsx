/**
 * Collapsible theory panel for Project 04 — Leaf Segmentation.
 */
import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

export default function LeafTheoryPanel() {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-2xl border border-slate-800 bg-graphite-800 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-graphite-700/40 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <BookOpen size={18} className="text-emerald-400" />
          <div>
            <h2 className="text-white font-semibold text-sm">Theory: HSV Segmentation & Area Estimation</h2>
            <p className="text-xs text-slate-500">
              Colour-space conversion, thresholding techniques, morphological post-processing, and pixel-based area measurement
            </p>
          </div>
        </div>
        {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {open && (
        <div className="px-6 pb-6 space-y-6 text-sm text-slate-300 leading-relaxed">
          {/* HSV Colour Space */}
          <div>
            <h3 className="text-white font-medium mb-2">HSV Colour Space</h3>
            <p className="text-slate-400 mb-2">
              The HSV (Hue, Saturation, Value) model represents colour as three intuitive channels:
            </p>
            <ul className="list-disc list-inside text-slate-400 space-y-1">
              <li><span className="text-emerald-300 font-medium">Hue (0°–360°)</span> — the dominant wavelength/colour. Green leaves typically occupy 35°–150°.</li>
              <li><span className="text-emerald-300 font-medium">Saturation (0–100%)</span> — colour purity. Leaves tend to have moderate-to-high saturation; grey backgrounds are low.</li>
              <li><span className="text-emerald-300 font-medium">Value (0–100%)</span> — brightness. Excludes very dark shadows and very bright highlights.</li>
            </ul>
            <p className="text-slate-400 mt-2">
              By thresholding in HSV rather than RGB, we can separate "green" objects from other colours
              regardless of lighting intensity, making it ideal for natural leaf images.
            </p>
          </div>

          {/* Thresholding */}
          <div>
            <h3 className="text-white font-medium mb-2">Thresholding Techniques</h3>
            <p className="text-slate-400 mb-2">
              <strong className="text-slate-200">HSV Range Thresholding:</strong> A pixel is classified as "leaf" if
              its H, S, and V values all fall within the user-specified ranges. This produces a binary mask directly.
            </p>
            <p className="text-slate-400">
              <strong className="text-slate-200">Grayscale Thresholding:</strong> The image is converted to grayscale via
              ITU-R BT.601 luma weights (0.299R + 0.587G + 0.114B). A single global threshold separates foreground from
              background. Simpler but less discriminative than HSV for colour-specific segmentation.
            </p>
          </div>

          {/* Morphological Post-Processing */}
          <div>
            <h3 className="text-white font-medium mb-2">Morphological Opening (Noise Removal)</h3>
            <p className="text-slate-400">
              A 3×3 morphological opening (erosion followed by dilation) is applied to the binary mask. Erosion removes
              isolated foreground pixels smaller than the structuring element, and dilation restores the remaining object
              shapes. This cleans up small noise while preserving overall leaf boundaries.
            </p>
          </div>

          {/* Area Estimation */}
          <div>
            <h3 className="text-white font-medium mb-2">Area Estimation</h3>
            <p className="text-slate-400 mb-2">
              <strong className="text-slate-200">Pixel Area:</strong> The number of foreground (white) pixels in the
              binary mask directly gives the leaf area in pixel units.
            </p>
            <p className="text-slate-400">
              <strong className="text-slate-200">Physical Area:</strong> When a calibration value (pixels per mm) is
              provided, the physical area is computed as:
            </p>
            <div className="rounded-lg bg-graphite-900 border border-slate-800 px-4 py-2 font-mono text-xs text-emerald-300 text-center mt-2">
              Area (mm²) = Foreground Pixels ÷ (px/mm)²
            </div>
          </div>

          {/* Pipeline */}
          <div>
            <h3 className="text-white font-medium mb-2">Processing Pipeline</h3>
            <div className="flex flex-wrap gap-2 items-center text-xs font-mono">
              {['Input RGB', '→', 'HSV / Grayscale', '→', 'Threshold', '→', 'Binary Mask', '→', 'Opening', '→', 'Overlay + Area'].map((s, i) => (
                <span key={i} className={s === '→' ? 'text-slate-600' : 'px-2.5 py-1.5 rounded-lg bg-graphite-900 border border-slate-700 text-emerald-300'}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
