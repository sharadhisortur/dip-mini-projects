import { useEffect, useRef } from 'react';
import { Download } from 'lucide-react';
import { DetectedObject } from '../processing/objectExtraction';
import { downloadDataUrl } from '../../../utils/image/imageIO';

interface ObjectOverlayCanvasProps {
  sourceImageData: ImageData;
  objects: DetectedObject[];
  selectedObjectId: number | null;
  onSelectObject: (id: number) => void;
}

export default function ObjectOverlayCanvas({
  sourceImageData,
  objects,
  selectedObjectId,
  onSelectObject,
}: ObjectOverlayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = sourceImageData.width;
    canvas.height = sourceImageData.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.putImageData(sourceImageData, 0, 0);

    for (const obj of objects) {
      const isSelected = obj.id === selectedObjectId;
      const stroke = isSelected ? '#22d3ee' : '#3b82f6';

      // Contour
      if (obj.contour.length > 1) {
        ctx.beginPath();
        ctx.moveTo(obj.contour[0][0], obj.contour[0][1]);
        for (let i = 1; i < obj.contour.length; i++) {
          ctx.lineTo(obj.contour[i][0], obj.contour[i][1]);
        }
        ctx.closePath();
        ctx.strokeStyle = isSelected ? '#22d3ee' : 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = isSelected ? 2 : 1.25;
        ctx.stroke();
      }

      // Bounding Box
      ctx.strokeStyle = isSelected ? '#f59e0b' : 'rgba(139, 92, 246, 0.75)';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(obj.bbox.x, obj.bbox.y, obj.bbox.width, obj.bbox.height);
      ctx.setLineDash([]);

      // Centroid
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(obj.centroid.x, obj.centroid.y, isSelected ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();

      // Object ID label
      const label = `#${obj.id}`;
      ctx.font = 'bold 11px monospace';
      const tw = ctx.measureText(label).width + 8;
      const lx = Math.max(2, obj.bbox.x);
      const ly = Math.max(16, obj.bbox.y - 3);
      ctx.fillStyle = isSelected ? '#0891b2' : '#0f172a';
      ctx.fillRect(lx, ly - 13, tw, 15);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly - 13, tw, 15);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, lx + 4, ly - 2);
    }
  }, [sourceImageData, objects, selectedObjectId]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;

    const hit = objects.find(
      (o) =>
        cx >= o.bbox.x &&
        cx <= o.bbox.x + o.bbox.width &&
        cy >= o.bbox.y &&
        cy <= o.bbox.y + o.bbox.height
    );
    if (hit) onSelectObject(hit.id);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadDataUrl(canvas.toDataURL('image/png'), 'detected-objects-overlay.png');
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-graphite-800 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-graphite-700/70">
        <div>
          <span className="text-xs font-semibold text-white">Object Detection &amp; Contour Overlay</span>
          <span className="ml-2 text-[11px] font-mono text-slate-400">
            Click any bounding box to inspect object
          </span>
        </div>
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/90 hover:bg-cyan-500 text-white text-xs font-medium transition-colors"
        >
          <Download size={13} /> Download Overlay
        </button>
      </div>

      <div className="p-4 bg-graphite-900 flex items-center justify-center min-h-[260px]">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="max-w-full max-h-[380px] object-contain rounded-lg border border-slate-800 cursor-crosshair"
        />
      </div>

      <div className="px-4 py-2.5 border-t border-slate-800 flex flex-wrap gap-4 text-[11px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-cyan-400 inline-block" /> Contour</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 border border-dashed border-amber-400 inline-block" /> Bounding Box</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Centroid</span>
      </div>
    </div>
  );
}
