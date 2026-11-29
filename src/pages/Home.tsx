import { Link } from 'react-router-dom';
import { ArrowDown, FlaskConical, Layers, ChevronRight, Leaf } from 'lucide-react';
import ProjectCard from '../components/Card/ProjectCard';
import { LaplacianThumbnail, MorphThumbnail, GeomThumbnail, LeafThumbnail } from '../components/Card/ProjectThumbnails';

const projects = [
  {
    number: '01',
    title: 'Laplacian Image Sharpening',
    description: 'Enhance image details using second-order spatial derivatives. Apply the Laplacian filter and analyze quality improvements through MSE, PSNR, and SSIM metrics.',
    tags: ['Spatial Filtering', 'Laplacian', 'Image Enhancement'],
    route: '/project/01',
    thumbnail: <LaplacianThumbnail />,
    accentColor: 'text-blue-400',
  },
  {
    number: '02',
    title: 'Morphological Hole Filling',
    description: 'Fill unwanted holes inside segmented objects using morphological image processing. Experiment with structuring elements and analyze connectivity.',
    tags: ['Morphology', 'Region Filling', 'Closing'],
    route: '/project/02',
    thumbnail: <MorphThumbnail />,
    accentColor: 'text-violet-400',
  },
  {
    number: '03',
    title: 'Geometrical Descriptor Classification',
    description: 'Analyze and classify segmented objects using measurable geometrical features: area, perimeter, compactness, circularity, and rectangularity.',
    tags: ['Representation', 'Shape Analysis', 'Classification'],
    route: '/project/03',
    thumbnail: <GeomThumbnail />,
    accentColor: 'text-cyan-400',
  },
  {
    number: '04',
    title: 'Leaf Segmentation & Area Estimation',
    description: 'Segment green plant leaves from complex backgrounds using HSV color-space and grayscale thresholding. Extract binary masks and compute calibrated physical leaf area.',
    tags: ['HSV Segmentation', 'Thresholding', 'Area Estimation'],
    route: '/project/04',
    thumbnail: <LeafThumbnail />,
    accentColor: 'text-emerald-400',
  },
];

export default function Home() {
  return (
    <div>
      {/* ─── Hero ───────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex flex-col items-center justify-center overflow-hidden bg-grid px-6 text-center">
        {/* Background radial glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-blue-600/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-[400px] h-[400px] rounded-full bg-violet-600/5 blur-3xl" />
        </div>

        {/* Scan-line decoration */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/10 to-transparent" />

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Lab badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-xs font-mono mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Digital Image Processing Laboratory
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-4 tracking-tight">
            Explore.{' '}
            <span className="text-gradient-blue">Process.</span>
            <br />Understand.
          </h1>

          <p className="text-slate-400 text-lg leading-relaxed mb-10 max-w-xl mx-auto">
            An interactive DIP laboratory featuring hands-on mini‑projects covering spatial filtering, morphological processing, geometrical feature analysis, and leaf segmentation.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="#projects" className="btn-primary text-base px-7 py-3">
              View Projects
              <ChevronRight size={16} />
            </a>
            <a href="#about" className="btn-ghost text-base px-7 py-3">
              Learn More
            </a>
          </div>

          {/* Stats row */}
          <div className="mt-14 flex flex-wrap justify-center gap-8">
            {[
              { label: 'Projects', value: '4' },
              { label: 'Techniques', value: '16+' },
              { label: 'Topics Covered', value: 'Ch. 3–11' },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-bold text-gradient-blue">{value}</div>
                <div className="text-slate-500 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <a href="#projects" className="absolute bottom-8 text-slate-600 hover:text-blue-400 transition-colors animate-pulse-slow">
          <ArrowDown size={20} />
        </a>

        {/* Corner decorations */}
        <div className="absolute top-6 left-6 w-12 h-12 border-l-2 border-t-2 border-blue-500/20 rounded-tl-lg" />
        <div className="absolute top-6 right-6 w-12 h-12 border-r-2 border-t-2 border-blue-500/20 rounded-tr-lg" />
        <div className="absolute bottom-6 left-6 w-12 h-12 border-l-2 border-b-2 border-blue-500/20 rounded-bl-lg" />
        <div className="absolute bottom-6 right-6 w-12 h-12 border-r-2 border-b-2 border-blue-500/20 rounded-br-lg" />
      </section>

      {/* ─── Projects ───────────────────────────────── */}
      <section id="projects" className="max-w-7xl mx-auto px-6 py-24">
        <div className="mb-12">
          <p className="section-label mb-3">Laboratory Experiments</p>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="text-3xl font-bold text-white">
              Mini-Project Collection
            </h2>
            <p className="text-slate-500 text-sm max-w-sm">
              Select a project below to open its interactive workspace and study the underlying DIP concepts.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {projects.map((p) => (
            <ProjectCard key={p.number} {...p} />
          ))}
        </div>
      </section>

      {/* ─── About ──────────────────────────────────── */}
      <section id="about" className="border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Text */}
            <div>
              <p className="section-label mb-3">About This Lab</p>
              <h2 className="text-3xl font-bold text-white mb-4">
                What is Digital Image Processing?
              </h2>
              <p className="text-slate-400 leading-relaxed mb-5">
                Digital Image Processing (DIP) is the discipline of applying computational algorithms to digital images to enhance their quality, extract meaningful information, or transform them for specific applications. It is foundational to computer vision, medical imaging, remote sensing, and AI-driven visual analysis.
              </p>
              <p className="text-slate-400 leading-relaxed mb-8">
                These four mini-projects demonstrate key DIP concepts from spatial domain filtering and morphological operations to feature extraction and plant leaf segmentation — implemented as real, interactive browser experiments.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#projects" className="btn-primary">Explore Projects <ChevronRight size={15} /></a>
              </div>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 gap-4">
              {[
                {
                  icon: <FlaskConical size={18} className="text-blue-400" />,
                  title: 'Spatial Domain Processing',
                  desc: 'Operate directly on pixel values using convolution masks and derivative filters to sharpen, smooth, or detect features.',
                },
                {
                  icon: <Layers size={18} className="text-violet-400" />,
                  title: 'Morphological Operations',
                  desc: 'Apply set-theory operations — dilation, erosion, closing, opening — on binary and grayscale images to analyze structure.',
                },
                {
                  icon: <FlaskConical size={18} className="text-cyan-400" />,
                  title: 'Feature Extraction & Classification',
                  desc: 'Compute geometrical descriptors from segmented regions to identify and classify objects by shape attributes.',
                },
                {
                  icon: <Leaf size={18} className="text-emerald-400" />,
                  title: 'Color Segmentation & Area Estimation',
                  desc: 'Isolate objects using HSV color space and grayscale thresholding, measure pixel coverage, and estimate physical surface area.',
                },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="flex gap-4 p-5 rounded-xl bg-graphite-800 border border-slate-800">
                  <div className="mt-0.5 flex-shrink-0 w-9 h-9 rounded-lg bg-graphite-700 border border-slate-700 flex items-center justify-center">
                    {icon}
                  </div>
                  <div>
                    <h4 className="text-white font-medium text-sm mb-1">{title}</h4>
                    <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
