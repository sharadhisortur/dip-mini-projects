/**
 * Limitations panel for Project 04 — Leaf Segmentation.
 */
import { AlertTriangle } from 'lucide-react';

const LIMITATIONS = [
  {
    title: 'Lighting & Shadows',
    detail: 'Strong directional light or cast shadows can shift leaf pixels outside the HSV range, causing under-segmentation. Use Value range widening or shadow compensation in pre-processing.',
  },
  {
    title: 'Similar Background Colours',
    detail: 'If the background is green (grass, moss, another plant), the segmentation will include non-leaf regions. A narrower hue band and higher saturation threshold can help.',
  },
  {
    title: 'Yellowing or Brown Leaves',
    detail: 'Aging, diseased, or autumn leaves with yellow-brown tones may fall outside the typical green hue range (35°–150°). Extend the hue range towards 160°+ for warm-toned leaves.',
  },
  {
    title: 'Overlapping Leaves',
    detail: 'The binary mask treats all foreground pixels uniformly. Overlapping leaves are counted once, so total area may be under-estimated if leaves stack on each other.',
  },
  {
    title: 'Noise & Small Artefacts',
    detail: 'Pollen, water droplets, or image compression artefacts can produce stray foreground pixels. Morphological opening removes the smallest specks, but larger noise requires bigger structuring elements.',
  },
  {
    title: 'Calibration Accuracy',
    detail: 'Physical area estimation assumes the camera sensor plane is parallel to the leaf and the px/mm calibration is uniform across the image. Lens distortion or tilted subjects reduce accuracy.',
  },
  {
    title: 'Single Global Threshold',
    detail: 'Both HSV range and grayscale modes apply one global threshold to the entire image. For scenes with varying lighting (e.g., partial shade), adaptive or local thresholding would improve results.',
  },
];

export default function LimitationsPanel() {
  return (
    <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-6 space-y-4">
      <div className="flex items-center gap-2.5">
        <AlertTriangle size={18} className="text-amber-400" />
        <div>
          <h2 className="text-white font-semibold text-sm">Known Limitations</h2>
          <p className="text-xs text-slate-500">
            Understand where this segmentation approach may underperform
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {LIMITATIONS.map((lim) => (
          <div key={lim.title} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <h3 className="text-slate-100 font-medium text-xs mb-1">{lim.title}</h3>
            <p className="text-slate-400 text-xs leading-relaxed">{lim.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
