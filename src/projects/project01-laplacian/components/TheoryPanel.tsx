import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

export default function TheoryPanel() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-800 bg-graphite-800 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-graphite-700/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <BookOpen size={18} className="text-blue-400" />
          <div>
            <h3 className="text-white font-semibold text-sm">Theory &amp; Mathematical Formulation</h3>
            <p className="text-xs text-slate-500">Second-order derivatives, Laplacian kernels, sharpening equation, and metric definitions</p>
          </div>
        </div>
        {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {open && (
        <div className="px-6 pb-6 pt-2 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-300 leading-relaxed">
          <div>
            <h4 className="text-blue-400 font-semibold text-xs uppercase tracking-wider mb-2">1. Objective &amp; Second-Order Derivatives</h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-3">
              The Laplacian is an isotropic second-order spatial derivative operator:
            </p>
            <div className="rounded-lg bg-graphite-900 border border-slate-800 p-3 font-mono text-xs text-cyan-300 mb-3">
              ∇²f(x, y) = ∂²f/∂x² + ∂²f/∂y²
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Because second derivatives respond strongly to abrupt intensity changes (edges and fine details) and yield zero in constant or linear-ramp regions, adding the Laplacian back to the original image enhances edge crispness.
            </p>
          </div>

          <div>
            <h4 className="text-blue-400 font-semibold text-xs uppercase tracking-wider mb-2">2. Discrete Kernels &amp; Sharpening Equation</h4>
            <div className="grid grid-cols-2 gap-3 mb-3 font-mono text-xs">
              <div className="rounded-lg bg-graphite-900 border border-slate-800 p-2.5 text-center">
                <div className="text-slate-500 mb-1">4-Neighbour</div>
                <div className="text-slate-200">0 &nbsp; 1 &nbsp; 0</div>
                <div className="text-cyan-400">1 &nbsp;-4 &nbsp; 1</div>
                <div className="text-slate-200">0 &nbsp; 1 &nbsp; 0</div>
              </div>
              <div className="rounded-lg bg-graphite-900 border border-slate-800 p-2.5 text-center">
                <div className="text-slate-500 mb-1">8-Neighbour</div>
                <div className="text-slate-200">1 &nbsp; 1 &nbsp; 1</div>
                <div className="text-cyan-400">1 &nbsp;-8 &nbsp; 1</div>
                <div className="text-slate-200">1 &nbsp; 1 &nbsp; 1</div>
              </div>
            </div>
            <div className="rounded-lg bg-graphite-900 border border-slate-800 p-3 font-mono text-xs text-blue-300">
              g(x, y) = clip( f(x, y) − c · ∇²f(x, y) )
            </div>
            <p className="text-slate-500 text-xs mt-2">
              Since the center coefficient is negative (−4 or −8), subtracting c · ∇²f adds the edge detail with the correct sign.
            </p>
          </div>

          <div>
            <h4 className="text-blue-400 font-semibold text-xs uppercase tracking-wider mb-2">3. Parameters &amp; Observations</h4>
            <ul className="space-y-1.5 text-xs text-slate-400 list-disc pl-4">
              <li><strong className="text-slate-200">Strength (c):</strong> Controls how much edge response is added. Moderate values (0.5–1.2) crisp edges; excessive values amplify noise and create halos.</li>
              <li><strong className="text-slate-200">Gamma (γ):</strong> Optional power-law intensity transform (s = r^γ). γ &lt; 1 brightens shadows; γ &gt; 1 deepens contrast.</li>
              <li><strong className="text-slate-200">Color Preservation:</strong> Computing ∇² on grayscale luminance and adding it uniformly to R, G, B avoids color-fringing artifacts.</li>
            </ul>
          </div>

          <div>
            <h4 className="text-blue-400 font-semibold text-xs uppercase tracking-wider mb-2">4. Quantitative Metrics</h4>
            <ul className="space-y-1.5 text-xs text-slate-400 list-disc pl-4">
              <li><strong className="text-slate-200">MSE:</strong> Mean Squared Error between original and sharpened luminance.</li>
              <li><strong className="text-slate-200">PSNR:</strong> Peak Signal-to-Noise Ratio in dB; inversely related to MSE.</li>
              <li><strong className="text-slate-200">SSIM:</strong> Structural Similarity Index (0–1) over 8×8 windows.</li>
              <li><strong className="text-slate-200">Key Caveat:</strong> These metrics compare against the unsharpened input as reference; lower PSNR/SSIM does not automatically mean poor subjective sharpness.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
