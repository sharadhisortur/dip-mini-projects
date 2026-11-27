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
  Download,
} from 'lucide-react';
import ImageUploader from '../../components/ImageUploader/ImageUploader';
import ImageComparison from '../../components/ImageComparison/ImageComparison';
import MetricCard from '../../components/MetricCard/MetricCard';
import StructuringElementLab from '../../projects/project02-morphology/components/StructuringElementLab';
import MorphTheoryPanel from '../../projects/project02-morphology/components/MorphTheoryPanel';
import { getProject02Samples } from '../../projects/project02-morphology/processing/sampleImages';
import {
  buildStructuringElement,
  closingBinary,
  ConnectivityType,
  maskToImageData,
  preprocessToBinary,
  regionFillBinary,
  SEShape,
  SESize,
  ThresholdMethod,
} from '../../projects/project02-morphology/processing/morphology';
import { computeMorphComparisonMetrics } from '../../projects/project02-morphology/analysis/morphMetrics';
import { buildMorphExplanation } from '../../projects/project02-morphology/analysis/explainMorphology';
import {
  downloadDataUrl,
  imageDataToDataUrl,
  LoadedImage,
  loadImageFromSource,
} from '../../utils/image/imageIO';

export default function Project02() {
  const samples = useMemo(() => getProject02Samples(), []);
  const [selectedId, setSelectedId] = useState<string>(samples[0].id);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [thresholdMethod, setThresholdMethod] = useState<ThresholdMethod>('otsu');
  const [manualThreshold, setManualThreshold] = useState<number>(128);
  const [invert, setInvert] = useState<boolean>(false);
  const [seShape, setSeShape] = useState<SEShape>('disk');
  const [seSize, setSeSize] = useState<SESize>(5);
  const [connectivity, setConnectivity] = useState<ConnectivityType>(8);
  const [compareTarget, setCompareTarget] = useState<'filled' | 'closed'>('filled');

  useEffect(() => {
    let active = true;
    const sample = samples.find((s) => s.id === selectedId);
    if (!sample) return;

    setLoadError(null);
    loadImageFromSource(sample.dataUrl, sample.name, 700)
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
      const img = await loadImageFromSource(dataUrl, file.name, 700);
      setSelectedId('custom-upload');
      setLoadedImage(img);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Invalid image upload.');
    }
  };

  const se = useMemo(() => buildStructuringElement(seShape, seSize), [seShape, seSize]);

  const results = useMemo(() => {
    if (!loadedImage) return null;
    const { width, height, imageData } = loadedImage;

    const prep = preprocessToBinary(imageData, thresholdMethod, manualThreshold, invert);
    const fill = regionFillBinary(prep.binaryMask, width, height, se, connectivity);
    const closedMask = closingBinary(prep.binaryMask, width, height, se);

    const grayUrl = imageDataToDataUrl(prep.grayscaleImageData);
    const binaryUrl = imageDataToDataUrl(prep.binaryImageData);
    const filledUrl = imageDataToDataUrl(maskToImageData(fill.filledMask, width, height));
    const closedUrl = imageDataToDataUrl(maskToImageData(closedMask, width, height));

    const metrics = computeMorphComparisonMetrics(
      prep.binaryMask,
      fill.filledMask,
      closedMask,
      width,
      height,
      connectivity
    );

    const explanation = buildMorphExplanation(
      loadedImage.name,
      seShape,
      seSize,
      connectivity,
      thresholdMethod,
      prep.usedThreshold,
      invert,
      fill.iterations,
      metrics
    );

    return {
      prep,
      fill,
      closedMask,
      grayUrl,
      binaryUrl,
      filledUrl,
      closedUrl,
      metrics,
      explanation,
    };
  }, [loadedImage, thresholdMethod, manualThreshold, invert, se, seShape, seSize, connectivity]);

  const handleReset = () => {
    setThresholdMethod('otsu');
    setManualThreshold(128);
    setInvert(false);
    setSeShape('disk');
    setSeSize(5);
    setConnectivity(8);
    setCompareTarget('filled');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-violet-400 text-sm transition-colors"
      >
        <ArrowLeft size={15} /> Back to Dashboard
      </Link>

      {/* Header */}
      <div className="border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-violet-400 border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 rounded-md">
            PROJECT 02
          </span>
          <span className="section-label text-violet-400/70">Morphological Image Processing</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Filling Holes in Segmented Objects
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-3xl leading-relaxed">
          Segment grayscale images into binary masks, fill enclosed interior holes via iterative morphological
          reconstruction, and compare with morphological closing across structuring element shapes and sizes.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {['Otsu & Manual Threshold', 'Region Filling', 'Morphological Closing', 'Structuring Elements', '4/8-Connectivity'].map((t) => (
            <span key={t} className="tag border-violet-500/20 bg-violet-500/10 text-violet-300">{t}</span>
          ))}
        </div>
      </div>

      {/* Input Gallery + Upload */}
      <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-white font-semibold text-sm">1. Select Sample Image or Upload</h2>
            <p className="text-xs text-slate-500">Choose from local segmented-object test images or upload PNG/JPG/JPEG</p>
          </div>
          {loadedImage && (
            <span className="font-mono text-xs text-slate-400 bg-graphite-900 border border-slate-700 px-2.5 py-1 rounded-md">
              Active: {loadedImage.name} ({loadedImage.width}×{loadedImage.height})
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {samples.map((s) => {
            const active = selectedId === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`group text-left rounded-xl border overflow-hidden transition-all ${
                  active
                    ? 'border-violet-500 bg-violet-500/10 shadow-[0_0_0_1px_rgba(139,92,246,0.4)]'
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
                  <div className={`text-xs font-semibold truncate ${active ? 'text-violet-300' : 'text-slate-200'}`}>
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
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{loadError}</div>
        )}
      </section>

      {/* Main Workspace */}
      {loadedImage && results && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Controls */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders size={16} className="text-violet-400" />
                  <h2 className="text-white font-semibold text-sm">Morphology Controls</h2>
                </div>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-violet-400 transition-colors"
                >
                  <RotateCcw size={13} /> Reset
                </button>
              </div>

              {/* Threshold Method */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Binary Thresholding ({results.prep.usedThreshold})
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2.5">
                  {(['otsu', 'manual'] as ThresholdMethod[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setThresholdMethod(m)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        thresholdMethod === m
                          ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m === 'otsu' ? "Otsu's Auto" : 'Manual Slider'}
                    </button>
                  ))}
                </div>
                {thresholdMethod === 'manual' && (
                  <input
                    type="range"
                    min={0}
                    max={255}
                    value={manualThreshold}
                    onChange={(e) => setManualThreshold(Number(e.target.value))}
                    className="w-full accent-violet-500 cursor-pointer"
                  />
                )}
              </div>

              {/* Invert Foreground / Background */}
              <label className="flex items-center justify-between rounded-xl border border-slate-700 bg-graphite-900/70 px-3.5 py-2.5 cursor-pointer">
                <span className="text-xs font-medium text-slate-300">Invert Foreground / Background</span>
                <input
                  type="checkbox"
                  checked={invert}
                  onChange={(e) => setInvert(e.target.checked)}
                  className="accent-violet-500 w-4 h-4 cursor-pointer"
                />
              </label>

              {/* Structuring Element Shape */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Structuring Element Shape
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['square', 'disk', 'cross'] as SEShape[]).map((sh) => (
                    <button
                      key={sh}
                      onClick={() => setSeShape(sh)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium capitalize transition-colors ${
                        seShape === sh
                          ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sh}
                    </button>
                  ))}
                </div>
              </div>

              {/* Structuring Element Size */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Structuring Element Size
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([3, 5, 7] as SESize[]).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSeSize(sz)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-medium transition-colors ${
                        seSize === sz
                          ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sz}×{sz}
                    </button>
                  ))}
                </div>

                {/* Live SE Matrix Preview */}
                <div className="mt-3 rounded-xl bg-graphite-900 border border-slate-800 p-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2 text-center">
                    Structuring Element Matrix ({seSize}×{seSize} {seShape})
                  </div>
                  <div
                    className="grid gap-1 mx-auto"
                    style={{
                      gridTemplateColumns: `repeat(${seSize}, minmax(0, 1fr))`,
                      maxWidth: `${seSize * 22}px`,
                    }}
                  >
                    {se.matrix.flat().map((v, idx) => (
                      <div
                        key={idx}
                        className={`h-4 rounded-sm border ${
                          v === 1
                            ? 'bg-violet-500/40 border-violet-400/60'
                            : 'bg-graphite-950 border-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Connectivity */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Component Connectivity
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {([4, 8] as ConnectivityType[]).map((c) => (
                    <button
                      key={c}
                      onClick={() => setConnectivity(c)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium transition-colors ${
                        connectivity === c
                          ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {c}-Connected
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Right Comparison */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-slate-700 bg-graphite-800 p-0.5">
                  <button
                    onClick={() => setCompareTarget('filled')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      compareTarget === 'filled' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Compare: Region Filled
                  </button>
                  <button
                    onClick={() => setCompareTarget('closed')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      compareTarget === 'closed' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Compare: Morphological Closing
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => downloadDataUrl(results.filledUrl, 'region-filled.png')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-graphite-800 hover:border-violet-500/60 text-xs text-slate-200"
                  >
                    <Download size={13} /> Filled PNG
                  </button>
                  <button
                    onClick={() => downloadDataUrl(results.closedUrl, 'morph-closed.png')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-graphite-800 hover:border-cyan-500/60 text-xs text-slate-200"
                  >
                    <Download size={13} /> Closed PNG
                  </button>
                </div>
              </div>

              <ImageComparison
                originalUrl={results.binaryUrl}
                enhancedUrl={compareTarget === 'filled' ? results.filledUrl : results.closedUrl}
                originalLabel="Binary Mask (A)"
                enhancedLabel={
                  compareTarget === 'filled'
                    ? `Region Filled (${results.fill.iterations} iters)`
                    : `Closing (${seSize}×${seSize} ${seShape})`
                }
                downloadFilename={compareTarget === 'filled' ? 'region-filled.png' : 'morph-closed.png'}
                width={loadedImage.width}
                height={loadedImage.height}
              />

              {/* 5-stage pipeline strip */}
              <div className="rounded-2xl border border-slate-800 bg-graphite-800 p-4">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                  5-Stage Morphological Pipeline
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { label: '1. Original', url: loadedImage.dataUrl },
                    { label: '2. Grayscale', url: results.grayUrl },
                    { label: '3. Binary Mask', url: results.binaryUrl },
                    { label: '4. Region Filled', url: results.filledUrl },
                    { label: '5. Closing', url: results.closedUrl },
                  ].map((st) => (
                    <div key={st.label} className="rounded-lg border border-slate-800 bg-graphite-900 p-2">
                      <div className="h-24 rounded bg-black overflow-hidden flex items-center justify-center mb-1.5">
                        <img src={st.url} alt={st.label} className="max-w-full max-h-full object-contain" />
                      </div>
                      <div className="text-[11px] font-mono text-slate-300 text-center truncate">{st.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Metrics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Original Foreground"
              value={results.metrics.original.foregroundCount.toLocaleString()}
              unit="px"
              hint={`${results.metrics.original.objectCount} object(s), ${results.metrics.original.holeCount} enclosed hole(s)`}
              accent="blue"
            />
            <MetricCard
              label="Region-Filled Added"
              value={`+${results.metrics.filledPixelsAdded.toLocaleString()}`}
              unit="px"
              hint={`+${results.metrics.filledAreaIncreasePercent.toFixed(2)}% area | Holes left: ${results.metrics.filled.holeCount}`}
              accent="emerald"
            />
            <MetricCard
              label="Closing Net Change"
              value={`${results.metrics.closedPixelsAdded >= 0 ? '+' : ''}${results.metrics.closedPixelsAdded.toLocaleString()}`}
              unit="px"
              hint={`Objects: ${results.metrics.closed.objectCount} | Holes left: ${results.metrics.closed.holeCount}`}
              accent="violet"
            />
            <MetricCard
              label="Reconstruction Convergence"
              value={`${results.fill.iterations}`}
              unit="iters"
              hint={results.fill.converged ? 'Converged cleanly to X(k+1) = X(k)' : 'Reached iteration cap'}
              accent="cyan"
            />
          </section>

          {/* Structuring Element Lab */}
          <StructuringElementLab
            binaryMask={results.prep.binaryMask}
            width={loadedImage.width}
            height={loadedImage.height}
            activeShape={seShape}
            activeSize={seSize}
            connectivity={connectivity}
            baseObjectCount={results.metrics.original.objectCount}
            baseHoleCount={results.metrics.original.holeCount}
            baseForegroundCount={results.metrics.original.foregroundCount}
          />

          {/* Dynamic Rule-Based Explanation */}
          <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Sparkles size={18} className="text-violet-400" />
              <div>
                <h2 className="text-white font-semibold text-sm">Morphological Analysis &amp; Observations</h2>
                <p className="text-xs text-slate-500">Dynamic interpretation from current binary mask, SE, and connectivity</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {results.explanation.map((item, idx) => {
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
                    : 'text-violet-400';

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

          <MorphTheoryPanel />
        </>
      )}
    </div>
  );
}
