import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  RotateCcw,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Target,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import ImageUploader from '../../components/ImageUploader/ImageUploader';
import MetricCard from '../../components/MetricCard/MetricCard';
import ObjectOverlayCanvas from '../../projects/project03-descriptors/components/ObjectOverlayCanvas';
import DescriptorTheoryPanel from '../../projects/project03-descriptors/components/DescriptorTheoryPanel';
import { getProject03Dataset } from '../../projects/project03-descriptors/processing/dataset';
import {
  OptionalMorphOp,
  runObjectExtractionPipeline,
} from '../../projects/project03-descriptors/processing/objectExtraction';
import {
  classifyObjectByDescriptors,
  computeFeatureNormalization,
} from '../../projects/project03-descriptors/classification/classifier';
import {
  ALL_CATEGORIES,
  buildAndEvaluateDataset,
  EvaluationReport,
} from '../../projects/project03-descriptors/evaluation/evaluateDataset';
import {
  ConnectivityType,
  ThresholdMethod,
} from '../../projects/project02-morphology/processing/morphology';
import {
  imageDataToDataUrl,
  LoadedImage,
  loadImageFromSource,
} from '../../utils/image/imageIO';

export default function Project03() {
  const dataset = useMemo(() => getProject03Dataset(), []);
  const [selectedSampleId, setSelectedSampleId] = useState<string>(dataset[0].id);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Preprocessing controls
  const [thresholdMethod, setThresholdMethod] = useState<ThresholdMethod>('otsu');
  const [manualThreshold, setManualThreshold] = useState<number>(128);
  const [invert, setInvert] = useState<boolean>(false);
  const [morphOp, setMorphOp] = useState<OptionalMorphOp>('none');
  const [connectivity, setConnectivity] = useState<ConnectivityType>(8);
  const [minObjectSize, setMinObjectSize] = useState<number>(60);

  // Object selection & comparison
  const [selectedObjId, setSelectedObjId] = useState<number | null>(null);
  const [compareObjId, setCompareObjId] = useState<number | null>(null);

  // Dataset LOOCV evaluation
  const [evalReport, setEvalReport] = useState<EvaluationReport | null>(null);

  useEffect(() => {
    let active = true;
    buildAndEvaluateDataset(dataset).then((report) => {
      if (active) setEvalReport(report);
    });
    return () => {
      active = false;
    };
  }, [dataset]);

  useEffect(() => {
    let active = true;
    const sample = dataset.find((s) => s.id === selectedSampleId);
    if (!sample) return;
    setLoadError(null);
    loadImageFromSource(sample.dataUrl, sample.name, 650)
      .then((img) => {
        if (active) setLoadedImage(img);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Failed to load sample.');
      });
    return () => {
      active = false;
    };
  }, [selectedSampleId, dataset]);

  const handleUpload = async (file: File, dataUrl: string) => {
    setLoadError(null);
    try {
      const img = await loadImageFromSource(dataUrl, file.name, 650);
      setSelectedSampleId('custom-upload');
      setLoadedImage(img);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Invalid image upload.');
    }
  };

  const pipeline = useMemo(() => {
    if (!loadedImage) return null;
    const res = runObjectExtractionPipeline(
      loadedImage.imageData,
      thresholdMethod,
      manualThreshold,
      invert,
      morphOp,
      connectivity,
      minObjectSize
    );
    return {
      ...res,
      grayUrl: imageDataToDataUrl(res.grayscaleImageData),
      binaryUrl: imageDataToDataUrl(res.binaryImageData),
      morphUrl: imageDataToDataUrl(res.morphologyImageData),
    };
  }, [loadedImage, thresholdMethod, manualThreshold, invert, morphOp, connectivity, minObjectSize]);

  // Keep selected object IDs valid
  useEffect(() => {
    if (!pipeline || pipeline.objects.length === 0) {
      setSelectedObjId(null);
      setCompareObjId(null);
      return;
    }
    if (!pipeline.objects.some((o) => o.id === selectedObjId)) {
      setSelectedObjId(pipeline.objects[0].id);
    }
    if (!pipeline.objects.some((o) => o.id === compareObjId)) {
      setCompareObjId(pipeline.objects.length > 1 ? pipeline.objects[1].id : pipeline.objects[0].id);
    }
  }, [pipeline, selectedObjId, compareObjId]);

  const normStats = useMemo(() => {
    if (!evalReport) return null;
    return computeFeatureNormalization(evalReport.referenceBank);
  }, [evalReport]);

  const classifications = useMemo(() => {
    if (!pipeline || !evalReport || !normStats) return new Map();
    const map = new Map();
    for (const obj of pipeline.objects) {
      map.set(
        obj.id,
        classifyObjectByDescriptors(obj.descriptors, evalReport.referenceBank, normStats)
      );
    }
    return map;
  }, [pipeline, evalReport, normStats]);

  const selectedObj = pipeline?.objects.find((o) => o.id === selectedObjId) || null;
  const compareObj = pipeline?.objects.find((o) => o.id === compareObjId) || null;
  const selectedClass = selectedObj ? classifications.get(selectedObj.id) : null;
  const compareClass = compareObj ? classifications.get(compareObj.id) : null;

  const comparisonChartData = useMemo(() => {
    if (!selectedObj || !compareObj) return [];
    return [
      {
        feature: 'Circularity',
        objA: +selectedObj.descriptors.circularity.toFixed(3),
        objB: +compareObj.descriptors.circularity.toFixed(3),
      },
      {
        feature: 'Rectangularity',
        objA: +selectedObj.descriptors.rectangularity.toFixed(3),
        objB: +compareObj.descriptors.rectangularity.toFixed(3),
      },
      {
        feature: 'Aspect Ratio',
        objA: +selectedObj.descriptors.aspectRatio.toFixed(3),
        objB: +compareObj.descriptors.aspectRatio.toFixed(3),
      },
      {
        feature: 'Norm. Compactness (10/C)',
        objA: +(10 / Math.max(1, selectedObj.descriptors.compactness)).toFixed(3),
        objB: +(10 / Math.max(1, compareObj.descriptors.compactness)).toFixed(3),
      },
    ];
  }, [selectedObj, compareObj]);

  const handleReset = () => {
    setThresholdMethod('otsu');
    setManualThreshold(128);
    setInvert(false);
    setMorphOp('none');
    setConnectivity(8);
    setMinObjectSize(60);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 text-sm transition-colors"
      >
        <ArrowLeft size={15} /> Back to Dashboard
      </Link>

      {/* Header */}
      <div className="border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-cyan-400 border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 rounded-md">
            PROJECT 03
          </span>
          <span className="section-label text-cyan-400/70">Image Representation &amp; Description</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Region-Based Object Classification Using Geometrical Descriptors
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-3xl leading-relaxed">
          Segment binary regions, trace ordered contours, compute scale-invariant geometrical descriptors
          (Area, Perimeter, Compactness, Circularity, Rectangularity), classify objects via normalized feature
          matching, and evaluate performance with real Leave-One-Out Cross-Validation.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {['Connected Components', 'Contour Tracing', 'Geometrical Descriptors', 'Normalized k-NN', 'Confusion Matrix'].map((t) => (
            <span key={t} className="tag border-cyan-500/20 bg-cyan-500/10 text-cyan-300">{t}</span>
          ))}
        </div>
      </div>

      {/* Dataset Gallery & Upload */}
      <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-white font-semibold text-sm">1. Labeled Shape Dataset (6 Categories) or Upload</h2>
            <p className="text-xs text-slate-500">Select the multi-object scene, any labeled shape example, or upload your own image</p>
          </div>
          {loadedImage && (
            <span className="font-mono text-xs text-slate-400 bg-graphite-900 border border-slate-700 px-2.5 py-1 rounded-md">
              Active: {loadedImage.name} ({loadedImage.width}×{loadedImage.height})
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {dataset.map((s) => {
            const active = selectedSampleId === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedSampleId(s.id)}
                className={`group text-left rounded-xl border overflow-hidden transition-all ${
                  active
                    ? 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(6,182,212,0.4)]'
                    : 'border-slate-800 bg-graphite-900/70 hover:border-slate-600'
                }`}
              >
                <div className="h-16 bg-graphite-950 relative overflow-hidden">
                  <img src={s.dataUrl} alt={s.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform" />
                  <span className="absolute top-1 right-1 px-1 py-0.5 rounded bg-graphite-900/90 text-[8px] font-mono uppercase text-cyan-300 border border-slate-700">
                    {s.category}
                  </span>
                </div>
                <div className="p-2">
                  <div className={`text-[11px] font-semibold truncate ${active ? 'text-cyan-300' : 'text-slate-200'}`}>
                    {s.name}
                  </div>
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
      {loadedImage && pipeline && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Controls */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders size={16} className="text-cyan-400" />
                  <h2 className="text-white font-semibold text-sm">Segmentation Pipeline</h2>
                </div>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  <RotateCcw size={13} /> Reset
                </button>
              </div>

              {/* Thresholding */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Thresholding (T = {pipeline.usedThreshold})
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {(['otsu', 'manual'] as ThresholdMethod[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setThresholdMethod(m)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                        thresholdMethod === m
                          ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400'
                      }`}
                    >
                      {m === 'otsu' ? "Otsu's Auto" : 'Manual'}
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
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                )}
              </div>

              {/* Inversion */}
              <label className="flex items-center justify-between rounded-xl border border-slate-700 bg-graphite-900/70 px-3.5 py-2 cursor-pointer">
                <span className="text-xs font-medium text-slate-300">Invert Foreground / Background</span>
                <input
                  type="checkbox"
                  checked={invert}
                  onChange={(e) => setInvert(e.target.checked)}
                  className="accent-cyan-500 w-4 h-4 cursor-pointer"
                />
              </label>

              {/* Optional Morphology */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Optional Morphology (3×3 Disk)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['none', 'opening', 'closing', 'erosion', 'dilation'] as OptionalMorphOp[]).map((op) => (
                    <button
                      key={op}
                      onClick={() => setMorphOp(op)}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-medium capitalize ${
                        morphOp === op
                          ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>

              {/* Connectivity */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Connected Components
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {([4, 8] as ConnectivityType[]).map((c) => (
                    <button
                      key={c}
                      onClick={() => setConnectivity(c)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                        connectivity === c
                          ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                          : 'border-slate-700 bg-graphite-900 text-slate-400'
                      }`}
                    >
                      {c}-Connected
                    </button>
                  ))}
                </div>
              </div>

              {/* Min Object Size Noise Filter */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="font-medium text-slate-300">Min Object Size Filter</label>
                  <span className="font-mono text-cyan-400">{minObjectSize} px</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={500}
                  step={10}
                  value={minObjectSize}
                  onChange={(e) => setMinObjectSize(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </aside>

            {/* Right Overlay & Intermediate Pipeline */}
            <div className="lg:col-span-8 space-y-4">
              <ObjectOverlayCanvas
                sourceImageData={loadedImage.imageData}
                objects={pipeline.objects}
                selectedObjectId={selectedObjId}
                onSelectObject={setSelectedObjId}
              />

              {/* Intermediate stages */}
              <div className="rounded-2xl border border-slate-800 bg-graphite-800 p-4">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                  Intermediate Pipeline Stages ({pipeline.objects.length} object(s) detected)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: '1. Original', url: loadedImage.dataUrl },
                    { label: '2. Grayscale', url: pipeline.grayUrl },
                    { label: '3. Binary Mask', url: pipeline.binaryUrl },
                    { label: `4. Morphology (${morphOp})`, url: pipeline.morphUrl },
                  ].map((st) => (
                    <div key={st.label} className="rounded-lg border border-slate-800 bg-graphite-900 p-2">
                      <div className="h-20 rounded bg-black overflow-hidden flex items-center justify-center mb-1.5">
                        <img src={st.url} alt={st.label} className="max-w-full max-h-full object-contain" />
                      </div>
                      <div className="text-[11px] font-mono text-slate-300 text-center truncate">{st.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Detected Objects Table */}
          <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-white font-semibold text-sm">2. Extracted Geometrical Descriptors &amp; Predictions</h2>
              <span className="text-xs text-slate-500">Click any row to inspect &amp; classify</span>
            </div>

            {pipeline.objects.length === 0 ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-300">
                No foreground objects met the minimum size ({minObjectSize} px). Try toggling Invert or lowering the threshold/size filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                      <th className="py-2.5 px-3">ID</th>
                      <th className="py-2.5 px-3">Area (px)</th>
                      <th className="py-2.5 px-3">Perimeter</th>
                      <th className="py-2.5 px-3">Compactness (P²/A)</th>
                      <th className="py-2.5 px-3">Circularity</th>
                      <th className="py-2.5 px-3">Rectangularity</th>
                      <th className="py-2.5 px-3">Aspect Ratio</th>
                      <th className="py-2.5 px-3">Predicted Class</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {pipeline.objects.map((obj) => {
                      const cls = classifications.get(obj.id);
                      const isSel = obj.id === selectedObjId;
                      return (
                        <tr
                          key={obj.id}
                          onClick={() => setSelectedObjId(obj.id)}
                          className={`cursor-pointer transition-colors ${
                            isSel ? 'bg-cyan-500/10 text-white' : 'hover:bg-graphite-700/40 text-slate-300'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-semibold text-cyan-400">#{obj.id}</td>
                          <td className="py-2.5 px-3">{obj.descriptors.area.toLocaleString()}</td>
                          <td className="py-2.5 px-3">{obj.descriptors.perimeter.toFixed(1)}</td>
                          <td className="py-2.5 px-3">{obj.descriptors.compactness.toFixed(2)}</td>
                          <td className="py-2.5 px-3">{obj.descriptors.circularity.toFixed(3)}</td>
                          <td className="py-2.5 px-3">{obj.descriptors.rectangularity.toFixed(3)}</td>
                          <td className="py-2.5 px-3">{obj.descriptors.aspectRatio.toFixed(3)}</td>
                          <td className="py-2.5 px-3">
                            {cls ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 capitalize">
                                {cls.predictedCategory}
                                {cls.uncertain && <AlertTriangle size={11} className="text-amber-400" />}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Selected Object Classification + Closest Match + Rule-Based Explanation */}
          {selectedObj && selectedClass && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Classification Card */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Target size={17} className="text-cyan-400" />
                  <h3 className="text-white font-semibold text-sm">
                    Object #{selectedObj.id} — Classification &amp; Closest Match
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-graphite-900 p-3 text-center">
                    <div className="text-[10px] font-mono text-slate-500 mb-1.5">CROPPED OBJECT #{selectedObj.id}</div>
                    <img
                      src={selectedObj.cropDataUrl}
                      alt={`Object ${selectedObj.id}`}
                      className="h-24 mx-auto object-contain rounded"
                    />
                    <div className="mt-2 font-mono text-xs text-cyan-300 capitalize font-semibold">
                      Predicted: {selectedClass.predictedCategory}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-graphite-900 p-3 text-center">
                    <div className="text-[10px] font-mono text-slate-500 mb-1.5">CLOSEST DATASET MATCH</div>
                    <img
                      src={selectedClass.closestMatch.dataUrl}
                      alt={selectedClass.closestMatch.sampleName}
                      className="h-24 mx-auto object-contain rounded"
                    />
                    <div className="mt-2 font-mono text-xs text-slate-300 truncate">
                      {selectedClass.closestMatch.sampleName}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">
                      z-dist = {selectedClass.normalizedDistance.toFixed(3)}
                    </div>
                  </div>
                </div>

                {selectedClass.uncertain && selectedClass.uncertaintyReason && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2 text-xs text-amber-200">
                    <AlertTriangle size={15} className="mt-0.5 flex-shrink-0 text-amber-400" />
                    <span><strong>Low Match Certainty:</strong> {selectedClass.uncertaintyReason}</span>
                  </div>
                )}

                {/* Feature Differences */}
                <div className="rounded-xl border border-slate-800 bg-graphite-900/70 p-3 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Feature Differences vs. Closest Match
                  </div>
                  {selectedClass.featureDiffs.map((fd: { feature: string; objectVal: number; referenceVal: number; diff: number }) => (
                    <div key={fd.feature} className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">{fd.feature}</span>
                      <span className="text-slate-200">
                        {fd.objectVal.toFixed(3)} vs {fd.referenceVal.toFixed(3)}{' '}
                        <span className="text-cyan-400">
                          ({fd.diff >= 0 ? '+' : ''}{fd.diff.toFixed(3)})
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rule-based explanation */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-graphite-800 p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={17} className="text-cyan-400" />
                  <h3 className="text-white font-semibold text-sm">Transparent Rule-Based Explanation</h3>
                </div>

                <div className="space-y-2.5">
                  {selectedClass.explanation.map((line: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-graphite-900/60 p-3 text-xs text-slate-300 leading-relaxed">
                      <CheckCircle2 size={15} className="mt-0.5 flex-shrink-0 text-cyan-400" />
                      <span>{line}</span>
                    </div>
                  ))}
                  <div className="rounded-xl border border-slate-800 bg-graphite-900/60 p-3 text-xs text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">Why Area Alone Is Insufficient &amp; Failure Modes:</strong>{' '}
                    Two completely different shapes (e.g., a circle and a square) can have the exact same pixel area.
                    Classification can fail when thresholding merges touching objects, noise spikes inflate perimeter
                    (lowering circularity), or rotated rectangles/irregular shapes fall between prototype boundaries.
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Descriptor Comparison Lab */}
          {selectedObj && compareObj && (
            <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BarChart3 size={18} className="text-cyan-400" />
                  <div>
                    <h2 className="text-white font-semibold text-sm">Descriptor Comparison Lab</h2>
                    <p className="text-xs text-slate-500">Compare real geometrical features between two detected objects side-by-side</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-400">Object A:</span>
                  <select
                    value={selectedObj.id}
                    onChange={(e) => setSelectedObjId(Number(e.target.value))}
                    className="rounded-lg border border-slate-700 bg-graphite-900 px-2.5 py-1.5 text-cyan-300 font-mono"
                  >
                    {pipeline.objects.map((o) => (
                      <option key={o.id} value={o.id}>
                        #{o.id} ({classifications.get(o.id)?.predictedCategory ?? 'obj'})
                      </option>
                    ))}
                  </select>

                  <span className="text-slate-400 ml-2">Object B:</span>
                  <select
                    value={compareObj.id}
                    onChange={(e) => setCompareObjId(Number(e.target.value))}
                    className="rounded-lg border border-slate-700 bg-graphite-900 px-2.5 py-1.5 text-violet-300 font-mono"
                  >
                    {pipeline.objects.map((o) => (
                      <option key={o.id} value={o.id}>
                        #{o.id} ({classifications.get(o.id)?.predictedCategory ?? 'obj'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="feature" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} domain={[0, 1.1]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f1117', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="objA"
                      name={`Object #${selectedObj.id} (${selectedClass?.predictedCategory ?? ''})`}
                      fill="#22d3ee"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="objB"
                      name={`Object #${compareObj.id} (${compareClass?.predictedCategory ?? ''})`}
                      fill="#a78bfa"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}
        </>
      )}

      {/* Dataset Evaluation Dashboard & Confusion Matrix */}
      {evalReport && (
        <section className="rounded-2xl border border-slate-800 bg-graphite-800 p-6 space-y-5">
          <div>
            <h2 className="text-white font-semibold text-sm">
              3. Dataset Evaluation Dashboard (Leave-One-Out Cross-Validation)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Computed live across all {evalReport.totalSamples} single-object labeled samples in the local reference dataset.
              Each sample is held out and classified against the remaining {evalReport.totalSamples - 1} samples (not an independent external test set).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label="LOOCV Accuracy"
              value={`${(evalReport.accuracy * 100).toFixed(1)}%`}
              hint={`${evalReport.correctCount} / ${evalReport.totalSamples} samples correctly matched`}
              accent="emerald"
            />
            <MetricCard
              label="Classification Error"
              value={`${(evalReport.classificationError * 100).toFixed(1)}%`}
              hint="Error rate = 1 − Accuracy"
              accent="violet"
            />
            <MetricCard
              label="Categories Evaluated"
              value={`${ALL_CATEGORIES.length}`}
              hint="circle, square, rectangle, triangle, ellipse, irregular"
              accent="cyan"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Confusion Matrix */}
            <div className="lg:col-span-7 overflow-x-auto">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                Confusion Matrix (Rows = Actual, Columns = Predicted)
              </div>
              <table className="w-full text-center border-collapse font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="p-2 text-left">Actual \ Pred</th>
                    {ALL_CATEGORIES.map((c) => (
                      <th key={c} className="p-2 capitalize">{c.slice(0, 5)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {ALL_CATEGORIES.map((rowCat, rIdx) => (
                    <tr key={rowCat}>
                      <td className="p-2 text-left capitalize text-slate-300 font-semibold">{rowCat}</td>
                      {ALL_CATEGORIES.map((colCat, cIdx) => {
                        const val = evalReport.confusionMatrix[rIdx][cIdx];
                        const isDiag = rIdx === cIdx;
                        return (
                          <td
                            key={colCat}
                            className={`p-2 rounded ${
                              isDiag && val > 0
                                ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                                : val > 0
                                ? 'bg-rose-500/20 text-rose-300 font-bold'
                                : 'text-slate-600'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Per-Class Precision & Recall */}
            <div className="lg:col-span-5 overflow-x-auto">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                Per-Category Precision &amp; Recall
              </div>
              <table className="w-full text-left border-collapse font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="p-2">Category</th>
                    <th className="p-2">Support</th>
                    <th className="p-2">Precision</th>
                    <th className="p-2">Recall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {evalReport.categoryMetrics.map((m) => (
                    <tr key={m.category}>
                      <td className="p-2 capitalize text-slate-200">{m.category}</td>
                      <td className="p-2 text-slate-400">{m.support}</td>
                      <td className="p-2 text-cyan-300">{(m.precision * 100).toFixed(0)}%</td>
                      <td className="p-2 text-emerald-300">{(m.recall * 100).toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <DescriptorTheoryPanel />
    </div>
  );
}
