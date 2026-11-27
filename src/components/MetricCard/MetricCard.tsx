interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  accent?: 'blue' | 'cyan' | 'violet' | 'emerald';
}

const ACCENT_MAP = {
  blue: 'text-blue-400',
  cyan: 'text-cyan-400',
  violet: 'text-violet-400',
  emerald: 'text-emerald-400',
};

export default function MetricCard({
  label,
  value,
  unit,
  hint,
  accent = 'blue',
}: MetricCardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-graphite-800 p-4">
      <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
        {label}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={`text-2xl font-bold font-mono ${ACCENT_MAP[accent]}`}>{value}</span>
        {unit && <span className="text-xs font-mono text-slate-500">{unit}</span>}
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{hint}</p>}
    </div>
  );
}
