import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from 'recharts';
import type { Activity } from '../../types';
import { getDurationMinutes } from '../../utils/analytics';

interface Props {
  activities: Activity[];
}

export default function PerformanceByTypeChart({ activities }: Props) {
  const typeMap = new Map<string, { xp: number; minutes: number; count: number }>();

  for (const a of activities) {
    const existing = typeMap.get(a.type) ?? { xp: 0, minutes: 0, count: 0 };
    existing.xp += a.pointsAwarded;
    existing.minutes += getDurationMinutes(a);
    existing.count++;
    typeMap.set(a.type, existing);
  }

  const data = Array.from(typeMap.entries()).map(([type, stats]) => ({
    type,
    xpPerMin: stats.minutes > 0 ? +(stats.xp / stats.minutes).toFixed(2) : 0,
    avgXP: stats.count > 0 ? +(stats.xp / stats.count).toFixed(1) : 0,
    count: stats.count,
  }));

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Performance by Activity Type</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#64748b' }} />
          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#e2e8f0' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="xpPerMin" name="XP/min" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="avgXP" name="Avg XP" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
