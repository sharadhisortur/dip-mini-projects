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
  Eye,
} from 'lucide-react';
import ImageUploader from '../../components/ImageUploader/ImageUploader';
import ImageComparison from '../../components/ImageComparison/ImageComparison';
import HistogramChart from '../../components/HistogramChart/HistogramChart';
import MetricCard from '../../components/MetricCard/MetricCard';
import TheoryPanel from '../../projects/project01-laplacian/components/TheoryPanel';
import { getProject01Samples } from '../../projects/project01-laplacian/processing/sampleImages';
import {
  applyLaplacianSharpening,
  KERNELS,
  LaplacianKernelType,
  LaplacianParams,
} from '../../projects/project01-laplacian/processing/laplacian';
import { buildLaplacianExplanation } from '../../projects/project01-laplacian/analysis/explainLaplacian';
import {
  imageDataToDataUrl,
  LoadedImage,
  loadImageFromSource,
} from '../../utils/image/imageIO';
import {
  computeComparisonHistogram,
  computeImageMetrics,
  HistogramChannel,
} from '../../utils/metrics/imageMetrics';

const DEFAULT_PARAMS: LaplacianParams = {
  kernel: '4-neighbour',
  strength: 0.85,
  gamma: 1.0,
};

export default function Project01() {
  const samples = useMemo(() => getProject01Samples(), []);
  const [selectedId, setSelectedId] = useState<string>(samples[0].id);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [params, setParams] = useState<LaplacianParams>(DEFAULT_PARAMS);
  const [histChannel, setHistChannel] = useState<HistogramChannel>('gray');
  const [showLaplacianMap, setShowLaplacianMap] = useState(false);

  // Load initial sample image on mount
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

  // Run Laplacian sharpening whenever image or parameters change
  const processing = useMemo(() => {
    if (!loadedImage) return null;
    const res = applyLaplacianSharpening(loadedImage.imageData, params);
    const sharpenedUrl = imageDataToDataUrl(res.sharpenedImageData);
    const laplacianMapUrl = imageDataToDataUrl(res.laplacianMapImageData);
    const metrics = computeImageMetrics(loadedImage.imageData, res.sharpenedImageData);
    const explanation = buildLaplacianExplanation(
      loadedImage.name,
      params,
      res.stats,
      metrics
    );
    return { res, sharpenedUrl, laplacianMapUrl, metrics, explanation };
  }, [loadedImage, params]);

  const histogramData = useMemo(() => {
    if (!loadedImage || !processing) return [];
    return computeComparisonHistogram(
      loadedImage.imageData,
      processing.res.sharpenedImageData,
      histChannel
    );
  }, [loadedImage, processing, histChannel]);

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
    setShowLaplacianMap(false);
    setHistChannel('gray');
  };

  const activeKernel = KERNELS[params.kernel];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Back navigation */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-400 text-sm transition-colors"
      >
        <ArrowLeft size={15} /> Back to Dashboard
      </Link>

      {/* Project Header */}
      <div className="border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-blue-400 border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 rounded-md">
            PROJECT 01
          </span>
          <span className="section-label">Second-Order Spatial Derivatives</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Image Sharpening Using Laplacian Filtering
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-3xl leading-relaxed">
          Compute the 2D Laplacian response on grayscale luminance to isolate high-frequency edge transitions,
          subtract it from the original RGB channels to sharpen details, and evaluate output quality with histograms, MSE, PSNR, and SSIM.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {['Spatial Filtering', '4 & 8-Neighbour Kernels', 'Gamma Transform', 'Histograms', 'MSE / PSNR / SSIM'].map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
      </div>

      {/* Input Section: Sample Gallery + Uploader */}
      <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-white font-semibold text-sm">1. Select Sample Image or Upload</h2>
            <p className="text-xs text-slate-500">Choose from 5 local test scenes covering smooth, textured, and sharp-edge regions</p>
          </div>
          {loadedImage && (
            <span className="font-mono text-xs text-slate-400 bg-graphite-900 border border-slate-700 px-2.5 py-1 rounded-md">
              Active: {loadedImage.name} ({loadedImage.width}×{loadedImage.height})
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {samples.map((s) => {
            const active = selectedId === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`group text-left rounded-xl border overflow-hidden transition-all ${
                  active
                    ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_0_1px_rgba(59,130,246,0.4)]'
                    : 'border-slate-800 bg-graphite-900/70 hover:border-slate-600'
                }`}
              >
                <div className="h-20 overflow-hidden bg-graphite-950 relative">
                  <img src={s.dataUrl} alt={s.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-graphite-900/85 text-[9px] font-mono text-slate-300 border border-slate-700/70">
                    {s.category}
                  </span>
                </div>
                <div className="p-2.5">
                  <div className={`text-xs font-semibold truncate ${active ? 'text-blue-300' : 'text-slate-200'}`}>
                    {s.name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{s.description}</div>
                </div>
              </button>
            );
          })}
        </div>

        <ImageUploader onImageSelected={handleUpload} />

        {loadError && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {loadError}
          </div>
        )}
      </section>

      {/* Main Workspace: Controls + Comparison */}
      {loadedImage && processing && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Controls */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders size={16} className="text-blue-400" />
                  <h2 className="text-white font-semibold text-sm">Filter Parameters</h2>
                </div>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 transition-colors"
                >
                  <RotateCcw size={13} /> Reset
                </button>
              </div>

              {/* Kernel Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Laplacian Kernel
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['4-neighbour', '8-neighbour'] as LaplacianKernelType[]).map((k) => (
                    <button
                      key={k}
                      onClick={() => setParams((p) => ({ ...p, kernel: k }))}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                        params.kernel === k
                          ? 'border-blue-500 bg-blue-500/15 text-blue-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {k === '4-neighbour' ? '4-Neighbour (Axial)' : '8-Neighbour (Diagonal)'}
                    </button>
                  ))}
                </div>

                {/* Live Kernel Matrix Display */}
                <div className="mt-3 rounded-xl bg-graphite-900 border border-slate-800 p-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">
                    Active Convolution Mask (3×3)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 max-w-[160px] mx-auto font-mono text-xs">
                    {activeKernel.map((val, idx) => (
                      <div
                        key={idx}
                        className={`py-1.5 rounded text-center border ${
                          idx === 4
                            ? 'bg-blue-500/15 border-blue-500/40 text-cyan-300 font-bold'
                            : val === 1
                            ? 'bg-graphite-800 border-slate-700 text-slate-200'
                            : 'bg-graphite-950 border-slate-800 text-slate-600'
                        }`}
                      >
                        {val}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sharpening Strength */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label className="font-medium text-slate-300">Sharpening Strength (c)</label>
                  <span className="font-mono text-cyan-400">{params.strength.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={0.05}
                  value={params.strength}
                  onChange={(e) => setParams((p) => ({ ...p, strength: Number(e.target.value) }))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-600 mt-0.5">
                  <span>0.0 (Original)</span>
                  <span>1.0 (Standard)</span>
                  <span>3.0 (Strong)</span>
                </div>
              </div>

              {/* Gamma Correction */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label className="font-medium text-slate-300">Gamma Correction (γ)</label>
                  <span className="font-mono text-cyan-400">{params.gamma.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.2}
                  step={0.05}
                  value={params.gamma}
                  onChange={(e) => setParams((p) => ({ ...p, gamma: Number(e.target.value) }))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-600 mt-0.5">
                  <span>0.4 (Brighter)</span>
                  <span>1.0 (Neutral)</span>
                  <span>2.2 (Darker)</span>
                </div>
              </div>

              {/* Toggle Laplacian Edge Map */}
              <button
                onClick={() => setShowLaplacianMap((v) => !v)}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                  showLaplacianMap
                    ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300'
                    : 'border-slate-700 bg-graphite-900 text-slate-300 hover:border-slate-600'
                }`}
              >
                <Eye size={14} />
                {showLaplacianMap ? 'Showing Laplacian Response Map' : 'Inspect Laplacian Response Map (∇²f)'}
              </button>

              {/* Equation Pill */}
              <div className="rounded-lg bg-graphite-900 border border-slate-800 px-3 py-2 font-mono text-[11px] text-slate-400 text-center">
                g = clip( f − {params.strength.toFixed(2)}·∇²f )
                {Math.abs(params.gamma - 1) > 0.01 ? ` ^ ${params.gamma.toFixed(2)}` : ''}
              </div>
            </aside>

            {/* Right Image Comparison */}
            <div className="lg:col-span-8">
              <ImageComparison
                originalUrl={loadedImage.dataUrl}
                enhancedUrl={showLaplacianMap ? processing.laplacianMapUrl : processing.sharpenedUrl}
                originalLabel="Original"
                enhancedLabel={showLaplacianMap ? 'Laplacian Map (∇²f + 128)' : 'Sharpened Output'}
                downloadFilename={`laplacian-${params.kernel}-c${params.strength.toFixed(2)}.png`}
                width={loadedImage.width}
                height={loadedImage.height}
              />
            </div>
          </div>

          {/* Quantitative Metrics */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-white font-semibold text-sm">Quantitative Comparison Metrics (Computed from Pixels)</h2>
              <span className="text-xs text-slate-500">
                Reference: Original unsharpened luminance
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                label="Mean Squared Error (MSE)"
                value={processing.metrics.mse.toFixed(2)}
                hint="Average squared luminance difference from original (0 = identical)."
                accent="blue"
              />
              <MetricCard
                label="Peak Signal-to-Noise Ratio"
                value={processing.metrics.psnr !== null ? processing.metrics.psnr.toFixed(2) : '∞'}
                unit={processing.metrics.psnr !== null ? 'dB' : undefined}
                hint="Logarithmic inverse of MSE relative to 255."
                accent="cyan"
              />
              <MetricCard
                label="Structural Similarity (SSIM)"
                value={processing.metrics.ssim.toFixed(4)}
                hint="8×8 local structural similarity in [0, 1]."
                accent="emerald"
              />
              <MetricCard
                label="Clipped Pixels"
                value={processing.res.stats.totalClippedPercent.toFixed(2)}
                unit="%"
                hint={`${processing.res.stats.clippedLowPercent.toFixed(2)}% at 0, ${processing.res.stats.clippedHighPercent.toFixed(2)}% at 255.`}
                accent="violet"
              />
            </div>
          </section>

          {/* Histogram Comparison */}
          <HistogramChart
            data={histogramData}
            channel={histChannel}
            onChannelChange={setHistChannel}
          />

          {/* Dynamic Rule-Based Explanation */}
          <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Sparkles size={18} className="text-cyan-400" />
              <div>
                <h2 className="text-white font-semibold text-sm">Parameter &amp; Image Analysis</h2>
                <p className="text-xs text-slate-500">
                  Rule-based interpretation derived from the current image statistics and filter settings
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {processing.explanation.map((item, idx) => {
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

          {/* Collapsible Theory */}
          <TheoryPanel />
        </>
      )}
    </div>
  );
}
