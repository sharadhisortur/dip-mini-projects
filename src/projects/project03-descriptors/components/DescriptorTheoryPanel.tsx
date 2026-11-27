import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

export default function DescriptorTheoryPanel() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-800 bg-graphite-800 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-graphite-700/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <BookOpen size={18} className="text-cyan-400" />
          <div>
            <h3 className="text-white font-semibold text-sm">Theory: Representation, Geometrical Descriptors &amp; Evaluation</h3>
            <p className="text-xs text-slate-500">Connected components, boundary perimeter, scale-invariant descriptors, normalization, and LOOCV metrics</p>
          </div>
        </div>
        {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {open && (
        <div className="px-6 pb-6 pt-2 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-400 leading-relaxed">
          <div>
            <h4 className="text-cyan-400 font-semibold uppercase tracking-wider mb-2">1. Binary Segmentation &amp; Components</h4>
            <p>
              Images are converted to grayscale, binarized via Otsu or manual thresholding, optionally cleaned with morphology, and partitioned into labeled regions using 4- or 8-connected component labeling. A minimum-area filter removes tiny noise speckles.
            </p>
          </div>

          <div>
            <h4 className="text-cyan-400 font-semibold uppercase tracking-wider mb-2">2. Geometrical Descriptors</h4>
            <ul className="space-y-1 list-disc pl-4">
              <li><strong className="text-slate-200">Area (A):</strong> Total foreground pixels in the region.</li>
              <li><strong className="text-slate-200">Perimeter (P):</strong> Ordered contour length (1 per orthogonal step, √2 per diagonal step).</li>
              <li><strong className="text-slate-200">Compactness:</strong> P² / A (minimum 4π ≈ 12.57 for a circle).</li>
              <li><strong className="text-slate-200">Circularity:</strong> 4πA / P² ∈ (0, 1] (≈ 1.0 for circles).</li>
              <li><strong className="text-slate-200">Rectangularity:</strong> A / (W · H) ∈ (0, 1] (≈ 1.0 for axis-aligned rectangles/squares).</li>
            </ul>
          </div>

          <div>
            <h4 className="text-cyan-400 font-semibold uppercase tracking-wider mb-2">3. Feature Normalization &amp; Matching</h4>
            <p>
              Raw pixel Area (thousands) would completely overwhelm Circularity (0–1) in Euclidean distance. Using z-score standardization on scale-invariant shape descriptors ensures each feature contributes equally and classification remains invariant to object size.
            </p>
          </div>

          <div>
            <h4 className="text-cyan-400 font-semibold uppercase tracking-wider mb-2">4. Evaluation Metrics</h4>
            <p>
              Accuracy = (TP + TN) / N, Classification Error = 1 − Accuracy, Precision = TP / (TP + FP), Recall = TP / (TP + FN). Leave-One-Out Cross-Validation (LOOCV) holds each reference sample out while classifying it against the remaining samples.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
