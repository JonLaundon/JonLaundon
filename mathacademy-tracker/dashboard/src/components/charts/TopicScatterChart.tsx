import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, ZAxis,
} from 'recharts';
import type { TopicStats } from '../../types';

interface Props {
  data: TopicStats[];
}

export default function TopicScatterChart({ data }: Props) {
  const chartData = data.map((t) => ({
    x: t.avgDuration,
    y: t.successRate,
    z: t.count,
    name: t.topicName,
    course: t.courseName,
  }));

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Topic Performance (Time vs Success Rate)</h3>
      <ResponsiveContainer width="100%" height={350}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            type="number"
            dataKey="x"
            name="Avg Duration (min)"
            tick={{ fontSize: 11, fill: '#64748b' }}
            label={{ value: 'Avg Duration (min)', position: 'bottom', fill: '#64748b', fontSize: 11 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Success Rate (%)"
            tick={{ fontSize: 11, fill: '#64748b' }}
            domain={[0, 200]}
            label={{ value: 'Success Rate (%)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
          />
          <ZAxis type="number" dataKey="z" range={[40, 400]} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            formatter={(value: number, name: string) => {
              if (name === 'Avg Duration (min)') return [`${value.toFixed(1)} min`, name];
              if (name === 'Success Rate (%)') return [`${value.toFixed(0)}%`, name];
              return [value, name];
            }}
            labelFormatter={(_, payload) => {
              const item = payload?.[0]?.payload;
              return item ? `${item.name} (${item.course})` : '';
            }}
          />
          <Scatter data={chartData} fill="#3b82f6" fillOpacity={0.6} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
