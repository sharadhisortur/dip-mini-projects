import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  RotateCcw,
  Sliders,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Info,
  Layers,
  Leaf,
  Maximize2,
} from 'lucide-react';
import ImageUploader from '../../components/ImageUploader/ImageUploader';
import ImageComparison from '../../components/ImageComparison/ImageComparison';
import MetricCard from '../../components/MetricCard/MetricCard';
import LeafTheoryPanel from '../../projects/project04-leaves/components/LeafTheoryPanel';
import LimitationsPanel from '../../projects/project04-leaves/components/LimitationsPanel';
import { getProject04Samples } from '../../projects/project04-leaves/processing/sampleImages';
import {
  segmentLeaves,
  DEFAULT_PARAMS,
  LeafSegmentationParams,
  SegmentationMode,
} from '../../projects/project04-leaves/processing/leafSegmentation';
import { buildLeafExplanation } from '../../projects/project04-leaves/analysis/explainLeaf';
import {
  imageDataToDataUrl,
  LoadedImage,
  loadImageFromSource,
} from '../../utils/image/imageIO';

export default function Project04() {
  const samples = useMemo(() => getProject04Samples(), []);
  const [selectedId, setSelectedId] = useState<string>(samples[0].id);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [params, setParams] = useState<LeafSegmentationParams>(DEFAULT_PARAMS);
  const [activeView, setActiveView] = useState<'overlay' | 'mask' | 'hsv' | 'gray'>('overlay');

  // Load selected sample on mount / switch
  useEffect(() => {
    let active = true;
    const sample = samples.find((s) => s.id === selectedId);
    if (!sample) return;

    setLoadError(null);
    loadImageFromSource(sample.dataUrl, sample.name)
      .then((img) => {
        if (active) setLoadedImage(img);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Failed to load sample.');
      });

    return () => {
      active = false;
    };
  }, [selectedId, samples]);

  const handleUpload = async (file: File, dataUrl: string) => {
    setLoadError(null);
    try {
      const img = await loadImageFromSource(dataUrl, file.name);
      setSelectedId('custom-upload');
      setLoadedImage(img);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Invalid image upload.');
    }
  };

  // Run segmentation pipeline
  const resultData = useMemo(() => {
    if (!loadedImage) return null;
    const res = segmentLeaves(loadedImage.imageData, params);
    const maskUrl = imageDataToDataUrl(res.binaryMask);
    const overlayUrl = imageDataToDataUrl(res.segmentedOverlay);
    const hsvUrl = imageDataToDataUrl(res.hsvImageData);
    const grayUrl = imageDataToDataUrl(res.grayImageData);
    const explanation = buildLeafExplanation(loadedImage.name, params, res);
    return { res, maskUrl, overlayUrl, hsvUrl, grayUrl, explanation };
  }, [loadedImage, params]);

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
    setActiveView('overlay');
  };

  const processedDisplayUrl = useMemo(() => {
    if (!resultData) return '';
    switch (activeView) {
      case 'mask':
        return resultData.maskUrl;
      case 'hsv':
        return resultData.hsvUrl;
      case 'gray':
        return resultData.grayUrl;
      case 'overlay':
      default:
        return resultData.overlayUrl;
    }
  }, [resultData, activeView]);

  const processedLabel = useMemo(() => {
    switch (activeView) {
      case 'mask':
        return 'Binary Segmentation Mask';
      case 'hsv':
        return 'HSV Colour Representation';
      case 'gray':
        return 'Grayscale Luminance';
      case 'overlay':
      default:
        return 'Segmented Leaves (Isolated Foreground)';
    }
  }, [activeView]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Back navigation */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm transition-colors"
      >
        <ArrowLeft size={15} /> Back to Dashboard
      </Link>

      {/* Project Header */}
      <div className="border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 rounded-md">
            PROJECT 04
          </span>
          <span className="section-label">Thresholding &amp; Binary Segmentation</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Segmentation and Area Estimation of Plant Leaves
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-3xl leading-relaxed">
          Isolate plant leaves from complex backgrounds using interactive HSV colour-space thresholding and grayscale segmentation.
          Extract foreground leaf boundaries, generate binary masks, count pixel area, and convert to calibrated physical dimensions (mm² / cm²).
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {['HSV Color Space', 'Grayscale Thresholding', 'Binary Masking', 'Morphological Clean', 'Pixel Area', 'Metric Calibration'].map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
      </div>

      {/* Sample Gallery & Uploader */}
      <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-white font-semibold text-sm">1. Select Leaf Sample or Upload Image</h2>
            <p className="text-xs text-slate-500">Test with clean backgrounds, multiple leaves, or challenging soil surfaces</p>
          </div>
          {loadedImage && (
            <span className="font-mono text-xs text-slate-400 bg-graphite-900 border border-slate-700 px-2.5 py-1 rounded-md">
              Active: {loadedImage.name} ({loadedImage.width}×{loadedImage.height})
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {samples.map((s) => {
            const active = selectedId === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`group text-left rounded-xl border overflow-hidden transition-all ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(16,185,129,0.4)]'
                    : 'border-slate-800 bg-graphite-900/70 hover:border-slate-600'
                }`}
              >
                <div className="h-24 overflow-hidden bg-graphite-950 relative">
                  <img src={s.dataUrl} alt={s.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-graphite-900/85 text-[9px] font-mono text-slate-300 border border-slate-700/70">
                    {s.category}
                  </span>
                </div>
                <div className="p-2.5">
                  <div className={`text-xs font-semibold truncate ${active ? 'text-emerald-300' : 'text-slate-200'}`}>
                    {s.name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{s.description}</div>
                </div>
              </button>
            );
          })}
        </div>

        <ImageUploader onImageSelected={handleUpload} label="Upload your plant leaf image (PNG, JPG, WEBP)" />

        {loadError && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {loadError}
          </div>
        )}
      </section>

      {/* Main Workspace */}
      {loadedImage && resultData && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Controls */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders size={16} className="text-emerald-400" />
                  <h2 className="text-white font-semibold text-sm">Segmentation Controls</h2>
                </div>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 transition-colors"
                >
                  <RotateCcw size={13} /> Reset
                </button>
              </div>

              {/* Technique Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Segmentation Technique
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['hsv', 'grayscale'] as SegmentationMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setParams((p) => ({ ...p, mode }))}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                        params.mode === mode
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {mode === 'hsv' ? 'HSV Color Space' : 'Grayscale Luma'}
                    </button>
                  ))}
                </div>
              </div>

              {/* View Output Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Display Layer in Comparison
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'overlay', label: 'Leaf Overlay' },
                    { id: 'mask', label: 'Binary Mask' },
                    { id: 'hsv', label: 'HSV Space' },
                    { id: 'gray', label: 'Grayscale' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveView(tab.id as typeof activeView)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all ${
                        activeView === tab.id
                          ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                          : 'border-slate-800 bg-graphite-900 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* HSV Controls */}
              {params.mode === 'hsv' ? (
                <div className="space-y-4 pt-2 border-t border-slate-800/80">
                  <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">
                    HSV Green-Band Filters
                  </div>

                  {/* Hue Range */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Hue Range (H)</span>
                      <span className="font-mono text-emerald-400">{params.hsv.hMin}° – {params.hsv.hMax}°</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span>Min</span>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={params.hsv.hMin}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setParams((p) => ({ ...p, hsv: { ...p.hsv, hMin: val } }));
                          }}
                          className="flex-1 accent-emerald-500 cursor-pointer"
                        />
                        <span>{params.hsv.hMin}°</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span>Max</span>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={params.hsv.hMax}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setParams((p) => ({ ...p, hsv: { ...p.hsv, hMax: val } }));
                          }}
                          className="flex-1 accent-emerald-500 cursor-pointer"
                        />
                        <span>{params.hsv.hMax}°</span>
                      </div>
                    </div>
                  </div>

                  {/* Saturation Range */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Saturation Range (S)</span>
                      <span className="font-mono text-emerald-400">{params.hsv.sMin}% – {params.hsv.sMax}%</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span>Min</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={params.hsv.sMin}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setParams((p) => ({ ...p, hsv: { ...p.hsv, sMin: val } }));
                          }}
                          className="flex-1 accent-emerald-500 cursor-pointer"
                        />
                        <span>{params.hsv.sMin}%</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span>Max</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={params.hsv.sMax}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setParams((p) => ({ ...p, hsv: { ...p.hsv, sMax: val } }));
                          }}
                          className="flex-1 accent-emerald-500 cursor-pointer"
                        />
                        <span>{params.hsv.sMax}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Value Range */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Brightness / Value (V)</span>
                      <span className="font-mono text-emerald-400">{params.hsv.vMin}% – {params.hsv.vMax}%</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span>Min</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={params.hsv.vMin}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setParams((p) => ({ ...p, hsv: { ...p.hsv, vMin: val } }));
                          }}
                          className="flex-1 accent-emerald-500 cursor-pointer"
                        />
                        <span>{params.hsv.vMin}%</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span>Max</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={params.hsv.vMax}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setParams((p) => ({ ...p, hsv: { ...p.hsv, vMax: val } }));
                          }}
                          className="flex-1 accent-emerald-500 cursor-pointer"
                        />
                        <span>{params.hsv.vMax}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pt-2 border-t border-slate-800/80">
                  <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">
                    Grayscale Luma Threshold
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300">Luma Cutoff</span>
                      <span className="font-mono text-emerald-400">{params.grayThreshold} / 255</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={255}
                      value={params.grayThreshold}
                      onChange={(e) => setParams((p) => ({ ...p, grayThreshold: Number(e.target.value) }))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-slate-600 mt-0.5">
                      <span>0 (Strict)</span>
                      <span>128 (Mid)</span>
                      <span>255 (Lenient)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Morphological Post-Processing Toggle */}
              <div className="pt-2 border-t border-slate-800/80">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={params.morphClean}
                    onChange={(e) => setParams((p) => ({ ...p, morphClean: e.target.checked }))}
                    className="rounded accent-emerald-500 cursor-pointer"
                  />
                  <span className="text-xs text-slate-300 font-medium">
                    Morphological Noise Removal (3×3 Opening)
                  </span>
                </label>
                <p className="text-[11px] text-slate-500 mt-1 pl-6">
                  Removes isolated stray pixels and cleans leaf boundary noise.
                </p>
              </div>

              {/* Calibration Slider / Input */}
              <div className="pt-2 border-t border-slate-800/80">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-medium">Physical Calibration (Scale)</span>
                  <span className="font-mono text-emerald-400">
                    {params.calibration > 0 ? `${params.calibration} px/mm` : 'Uncalibrated'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={0.5}
                  value={params.calibration}
                  onChange={(e) => setParams((p) => ({ ...p, calibration: Number(e.target.value) }))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-600 mt-0.5">
                  <span>0 (Off)</span>
                  <span>5 px/mm</span>
                  <span>20 px/mm</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Set known pixels per mm from a reference ruler to convert pixel counts to mm² and cm².
                </p>
              </div>
            </aside>

            {/* Right Comparison Workspace */}
            <div className="lg:col-span-8 space-y-4">
              <ImageComparison
                originalUrl={loadedImage.dataUrl}
                enhancedUrl={processedDisplayUrl}
                originalLabel="Original Scene"
                enhancedLabel={processedLabel}
                downloadFilename={`segmented-leaves-${params.mode}.png`}
                width={loadedImage.width}
                height={loadedImage.height}
              />

              {/* Multi-stage pipeline preview strip */}
              <div className="rounded-2xl border border-slate-800 bg-graphite-800 p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                  <Layers size={14} className="text-emerald-400" />
                  Interactive Multi-Stage Segmentation Strip
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div
                    onClick={() => setActiveView('overlay')}
                    className={`cursor-pointer rounded-xl border p-2 text-center transition-all ${
                      activeView === 'overlay' ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-graphite-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="h-16 rounded overflow-hidden bg-graphite-950 flex items-center justify-center mb-1.5">
                      <img src={resultData.overlayUrl} alt="Overlay" className="max-h-full object-contain" />
                    </div>
                    <div className="text-[10px] font-mono text-slate-300">1. Segmented Leaves</div>
                  </div>

                  <div
                    onClick={() => setActiveView('mask')}
                    className={`cursor-pointer rounded-xl border p-2 text-center transition-all ${
                      activeView === 'mask' ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-graphite-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="h-16 rounded overflow-hidden bg-graphite-950 flex items-center justify-center mb-1.5">
                      <img src={resultData.maskUrl} alt="Mask" className="max-h-full object-contain" />
                    </div>
                    <div className="text-[10px] font-mono text-slate-300">2. Binary Mask</div>
                  </div>

                  <div
                    onClick={() => setActiveView('hsv')}
                    className={`cursor-pointer rounded-xl border p-2 text-center transition-all ${
                      activeView === 'hsv' ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-graphite-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="h-16 rounded overflow-hidden bg-graphite-950 flex items-center justify-center mb-1.5">
                      <img src={resultData.hsvUrl} alt="HSV" className="max-h-full object-contain" />
                    </div>
                    <div className="text-[10px] font-mono text-slate-300">3. HSV Representation</div>
                  </div>

                  <div
                    onClick={() => setActiveView('gray')}
                    className={`cursor-pointer rounded-xl border p-2 text-center transition-all ${
                      activeView === 'gray' ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-graphite-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="h-16 rounded overflow-hidden bg-graphite-950 flex items-center justify-center mb-1.5">
                      <img src={resultData.grayUrl} alt="Gray" className="max-h-full object-contain" />
                    </div>
                    <div className="text-[10px] font-mono text-slate-300">4. Grayscale Luma</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quantitative Metrics Row */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-white font-semibold text-sm">Segmentation &amp; Area Estimation Metrics</h2>
              <span className="text-xs text-slate-500 font-mono">
                Formula: A = ∑ M(x,y) where M(x,y) = 1
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                label="Foreground Pixels (Leaf Area)"
                value={resultData.res.foregroundPixels.toLocaleString()}
                unit="px"
                hint="Total connected count of classified leaf pixels."
                accent="emerald"
              />
              <MetricCard
                label="Surface Coverage"
                value={resultData.res.coveragePercent.toFixed(2)}
                unit="%"
                hint={`${resultData.res.foregroundPixels.toLocaleString()} / ${resultData.res.totalPixels.toLocaleString()} total image pixels.`}
                accent="cyan"
              />
              <MetricCard
                label="Calibrated Physical Area"
                value={
                  resultData.res.physicalAreaMm2 !== null
                    ? resultData.res.physicalAreaMm2.toFixed(1)
                    : 'Uncalibrated'
                }
                unit={resultData.res.physicalAreaMm2 !== null ? 'mm²' : undefined}
                hint={
                  resultData.res.physicalAreaMm2 !== null
                    ? `Equivalent to ${(resultData.res.physicalAreaMm2 / 100).toFixed(2)} cm² at ${params.calibration} px/mm.`
                    : 'Set scale calibration slider on the left to activate.'
                }
                accent="violet"
              />
              <MetricCard
                label="Noise Reduction"
                value={params.morphClean ? 'Active (3×3)' : 'Bypassed'}
                hint={params.morphClean ? 'Isolated background noise filtered by opening.' : 'Raw thresholded pixel classification.'}
                accent="blue"
              />
            </div>
          </section>

          {/* Rule-Based Analysis / Explanation */}
          <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Sparkles size={18} className="text-emerald-400" />
              <div>
                <h2 className="text-white font-semibold text-sm">Rule-Based Diagnostic Explanation</h2>
                <p className="text-xs text-slate-500">
                  Automated reasoning based on active HSV/luma parameters, mask statistics, and detected background
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {resultData.explanation.map((item, idx) => {
                const Icon =
                  item.tone === 'warning'
                    ? AlertTriangle
                    : item.tone === 'positive'
                    ? CheckCircle2
                    : Info;
                const border =
                  item.tone === 'warning'
                    ? 'border-amber-500/30 bg-amber-500/5'
                    : item.tone === 'positive'
                    ? 'border-emerald-500/25 bg-emerald-500/5'
                    : 'border-slate-800 bg-graphite-900/60';
                const iconColor =
                  item.tone === 'warning'
                    ? 'text-amber-400'
                    : item.tone === 'positive'
                    ? 'text-emerald-400'
                    : 'text-blue-400';

                return (
                  <div key={idx} className={`rounded-xl border p-4 ${border}`}>
                    <div className="flex items-start gap-2.5">
                      <Icon size={16} className={`mt-0.5 flex-shrink-0 ${iconColor}`} />
                      <div>
                        <h3 className="text-slate-100 font-medium text-xs mb-1">{item.title}</h3>
                        <p className="text-slate-400 text-xs leading-relaxed">{item.detail}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Theory Panel */}
          <LeafTheoryPanel />

          {/* Limitations Panel */}
          <LimitationsPanel />
        </>
      )}
    </div>
  );
}
