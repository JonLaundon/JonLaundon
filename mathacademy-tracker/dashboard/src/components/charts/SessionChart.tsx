import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, ZAxis,
} from 'recharts';
import type { SessionData } from '../../types';

interface Props {
  sessions: SessionData[];
}

export default function SessionChart({ sessions }: Props) {
  const data = sessions.map((s) => ({
    duration: +s.totalMinutes.toFixed(1),
    xpPerMin: +s.xpPerMinute.toFixed(2),
    xp: s.totalXP,
    activities: s.activities.length,
    date: new Date(s.startTime).toLocaleDateString(),
  }));

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Session Duration vs Efficiency</h3>
      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            type="number"
            dataKey="duration"
            name="Duration (min)"
            tick={{ fontSize: 11, fill: '#64748b' }}
            label={{ value: 'Duration (min)', position: 'bottom', fill: '#64748b', fontSize: 11 }}
          />
          <YAxis
            type="number"
            dataKey="xpPerMin"
            name="XP/min"
            tick={{ fontSize: 11, fill: '#64748b' }}
            label={{ value: 'XP/min', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
          />
          <ZAxis type="number" dataKey="xp" range={[40, 300]} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelFormatter={(_, payload) => {
              const item = payload?.[0]?.payload;
              return item ? `${item.date} (${item.activities} activities)` : '';
            }}
          />
          <Scatter data={data} fill="#8b5cf6" fillOpacity={0.6} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
