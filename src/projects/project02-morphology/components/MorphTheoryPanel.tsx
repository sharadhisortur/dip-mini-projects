import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

export default function MorphTheoryPanel() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-800 bg-graphite-800 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-graphite-700/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <BookOpen size={18} className="text-violet-400" />
          <div>
            <h3 className="text-white font-semibold text-sm">Theory: Binary Morphology, Region Filling &amp; Closing</h3>
            <p className="text-xs text-slate-500">Structuring elements, dilation, erosion, iterative reconstruction, and connectivity</p>
          </div>
        </div>
        {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {open && (
        <div className="px-6 pb-6 pt-2 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-400 leading-relaxed">
          <div>
            <h4 className="text-violet-400 font-semibold uppercase tracking-wider mb-2">1. Dilation &amp; Erosion</h4>
            <p className="mb-2">
              Given binary foreground mask <code className="text-slate-200">A</code> and structuring element <code className="text-slate-200">B</code>:
            </p>
            <ul className="space-y-1.5 list-disc pl-4">
              <li><strong className="text-slate-200">Dilation (A ⊕ B):</strong> Expands foreground boundaries wherever B hits A.</li>
              <li><strong className="text-slate-200">Erosion (A ⊖ B):</strong> Shrinks foreground boundaries, keeping only pixels where B fits completely inside A.</li>
            </ul>
          </div>

          <div>
            <h4 className="text-violet-400 font-semibold uppercase tracking-wider mb-2">2. Morphological Closing</h4>
            <div className="rounded-lg bg-graphite-900 border border-slate-800 p-2.5 font-mono text-violet-300 mb-2">
              A • B = (A ⊕ B) ⊖ B
            </div>
            <p>
              Closing smooths contours, bridges narrow gaps, and fills small holes smaller than the structuring element B. However, large enclosed holes are NOT filled unless B is larger than the hole.
            </p>
          </div>

          <div>
            <h4 className="text-violet-400 font-semibold uppercase tracking-wider mb-2">3. Iterative Region Filling</h4>
            <div className="rounded-lg bg-graphite-900 border border-slate-800 p-2.5 font-mono text-cyan-300 mb-2">
              X(k+1) = (X(k) ⊕ B) ∩ Aᶜ
            </div>
            <p>
              Starting from seed pixel(s) X(0) inside enclosed background holes, repeated dilation constrained by the complement Aᶜ grows the fill region until X(k+1) = X(k). The final result is A ∪ X(final), which fills holes of <em>any</em> size without altering external boundaries.
            </p>
          </div>

          <div>
            <h4 className="text-violet-400 font-semibold uppercase tracking-wider mb-2">4. Connectivity (4 vs 8)</h4>
            <p>
              4-connectivity considers only horizontal/vertical neighbors; 8-connectivity includes diagonals. In digital topology, using dual connectivity between foreground (8) and background (4) prevents diagonal boundary leaks during hole detection.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
