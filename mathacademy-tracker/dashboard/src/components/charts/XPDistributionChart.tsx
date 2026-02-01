import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine,
} from 'recharts';
import { percentile } from '../../utils/analytics';

interface Props {
  values: number[];
}

export default function XPDistributionChart({ values }: Props) {
  if (values.length === 0) return null;

  // Build histogram bins
  const maxVal = Math.min(Math.ceil(percentile(values, 95)), 20);
  const binSize = Math.max(maxVal / 20, 0.5);
  const bins = new Map<number, number>();

  for (const v of values) {
    const bin = Math.floor(v / binSize) * binSize;
    if (bin <= maxVal) {
      bins.set(bin, (bins.get(bin) ?? 0) + 1);
    }
  }

  const data = Array.from(bins.entries())
    .sort(([a], [b]) => a - b)
    .map(([bin, count]) => ({
      range: `${bin.toFixed(1)}`,
      count,
    }));

  const p25 = percentile(values, 25);
  const p50 = percentile(values, 50);
  const p75 = percentile(values, 75);

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-2">XP/Minute Distribution</h3>
      <div className="flex gap-4 mb-3 text-xs text-slate-400">
        <span>P25: <span className="text-blue-400">{p25.toFixed(1)}</span></span>
        <span>P50: <span className="text-emerald-400">{p50.toFixed(1)}</span></span>
        <span>P75: <span className="text-violet-400">{p75.toFixed(1)}</span></span>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#64748b' }} interval={2} />
          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#e2e8f0' }}
          />
          <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
