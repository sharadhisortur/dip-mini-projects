import { Link } from 'react-router-dom';
import { Aperture, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/60 bg-graphite-900 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Aperture size={15} className="text-white" />
              </div>
              <span className="text-white font-semibold text-sm">DIP Mini-Projects Lab</span>
            </div>
            <p className="text-slate-500 text-xs leading-relaxed">
              An interactive web application for exploring Digital Image Processing techniques, built as a college course project.
            </p>
          </div>

          {/* Links */}
          <div>
            <p className="text-slate-400 font-medium text-xs uppercase tracking-widest mb-3">Projects</p>
            <ul className="space-y-2">
              <li><Link to="/project/01" className="text-slate-500 hover:text-blue-400 text-xs transition-colors">01 — Laplacian Image Sharpening</Link></li>
              <li><Link to="/project/02" className="text-slate-500 hover:text-blue-400 text-xs transition-colors">02 — Morphological Hole Filling</Link></li>
              <li><Link to="/project/03" className="text-slate-500 hover:text-blue-400 text-xs transition-colors">03 — Geometrical Descriptor Classification</Link></li>
              <li><Link to="/project/04" className="text-slate-500 hover:text-blue-400 text-xs transition-colors">04 — Leaf Segmentation &amp; Area Estimation</Link></li>
            </ul>
          </div>

          {/* Course info */}
          <div>
            <p className="text-slate-400 font-medium text-xs uppercase tracking-widest mb-3">Course Info</p>
            <ul className="space-y-1.5 text-xs text-slate-500">
              <li>Digital Image Processing</li>
              <li>B.E. Computer Science &amp; Engineering</li>
              <li>Mini-Project Assignment</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/60 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-slate-600 text-xs font-mono">© 2026 DIP Mini-Projects Lab. Course Project.</p>
          <div className="flex items-center gap-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-600 hover:text-blue-400 transition-colors inline-flex items-center gap-1 text-xs">
              <ExternalLink size={13} /> GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
