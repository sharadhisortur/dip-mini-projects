import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { HistogramBin, HistogramChannel } from '../../utils/metrics/imageMetrics';

interface HistogramChartProps {
  data: HistogramBin[];
  channel: HistogramChannel;
  onChannelChange: (ch: HistogramChannel) => void;
}

const CHANNELS: { id: HistogramChannel; label: string }[] = [
  { id: 'gray', label: 'Grayscale' },
  { id: 'r', label: 'Red' },
  { id: 'g', label: 'Green' },
  { id: 'b', label: 'Blue' },
];

export default function HistogramChart({
  data,
  channel,
  onChannelChange,
}: HistogramChartProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-graphite-800 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-white font-semibold text-sm">Intensity Histogram Comparison</h3>
          <p className="text-xs text-slate-500">Pixel intensity distribution (0–255) before and after sharpening</p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 bg-graphite-900 p-0.5">
          {CHANNELS.map((ch) => (
            <button
              key={ch.id}
              onClick={() => onChannelChange(ch.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                channel === ch.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 14 }}>
            <defs>
              <linearGradient id="origHistGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="enhHistGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="intensity"
              stroke="#64748b"
              tick={{ fontSize: 10 }}
              ticks={[0, 64, 128, 192, 255]}
              label={{ value: 'Pixel Intensity (0–255)', position: 'insideBottom', offset: -8, fill: '#64748b', fontSize: 11 }}
            />
            <YAxis
              stroke="#64748b"
              tick={{ fontSize: 10 }}
              width={48}
              label={{ value: 'Pixels', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f1117',
                borderColor: '#334155',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelFormatter={(v) => `Intensity: ${v}`}
            />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: '12px' }} />
            <Area
              type="monotone"
              dataKey="original"
              name="Original"
              stroke="#94a3b8"
              strokeWidth={1.5}
              fill="url(#origHistGrad)"
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="enhanced"
              name="Sharpened"
              stroke="#38bdf8"
              strokeWidth={1.75}
              fill="url(#enhHistGrad)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
