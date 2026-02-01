import { useMemo } from 'react';
import FilterBar from '../components/layout/FilterBar';
import StatCard from '../components/ui/StatCard';
import SessionChart from '../components/charts/SessionChart';
import HourlyPerformanceChart from '../components/charts/HourlyPerformanceChart';
import { getSessions, getPerformanceByHour, percentile } from '../utils/analytics';
import { useActivityData } from '../hooks/useActivityData';

export default function Sessions() {
  const { activities, filters, setTimeRange, loading } = useActivityData();

  const sessions = useMemo(() => getSessions(activities), [activities]);
  const hourlyData = useMemo(() => getPerformanceByHour(activities), [activities]);

  const sessionStats = useMemo(() => {
    if (sessions.length === 0) return { avg: 0, median: 0, total: 0, avgXPPerMin: 0, best: 0 };
    const durations = sessions.map((s) => s.totalMinutes);
    const xpRates = sessions.map((s) => s.xpPerMinute);
    return {
      avg: durations.reduce((s, d) => s + d, 0) / durations.length,
      median: percentile(durations, 50),
      total: sessions.length,
      avgXPPerMin: xpRates.reduce((s, r) => s + r, 0) / xpRates.length,
      best: Math.max(...xpRates),
    };
  }, [sessions]);

  // Day-of-week heatmap data
  const weekdayHeatmap = useMemo(() => {
    const grid: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
    for (const a of activities) {
      const d = new Date(a.completed);
      grid[d.getDay()][d.getHours()] += a.pointsAwarded;
    }
    return grid;
  }, [activities]);

  const maxHeat = Math.max(...weekdayHeatmap.flat(), 1);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4">Session Analysis</h2>

      <FilterBar
        timeRange={filters.timeRange}
        onTimeRangeChange={setTimeRange}
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard label="Total Sessions" value={sessionStats.total} color="blue" />
        <StatCard label="Avg Duration" value={`${sessionStats.avg.toFixed(0)}m`} color="purple" />
        <StatCard label="Median Duration" value={`${sessionStats.median.toFixed(0)}m`} color="green" />
        <StatCard label="Avg XP/Min" value={sessionStats.avgXPPerMin.toFixed(2)} color="orange" />
        <StatCard label="Best XP/Min" value={sessionStats.best.toFixed(2)} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <SessionChart sessions={sessions} />
        <HourlyPerformanceChart data={hourlyData} />
      </div>

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 mb-6">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Weekly Activity Heatmap (XP by Day &amp; Hour)</h3>
        <div className="overflow-x-auto">
          <div className="flex gap-[2px]">
            <div className="flex flex-col gap-[2px] mr-1">
              <div className="h-5 w-8" />
              {dayNames.map((d) => (
                <div key={d} className="h-5 w-8 text-[10px] text-slate-500 flex items-center">{d}</div>
              ))}
            </div>
            {Array.from({ length: 24 }, (_, h) => (
              <div key={h} className="flex flex-col gap-[2px]">
                <div className="h-5 text-[9px] text-slate-500 text-center w-5">{h}</div>
                {Array.from({ length: 7 }, (_, d) => {
                  const val = weekdayHeatmap[d][h];
                  const intensity = val / maxHeat;
                  let bg = '#1e293b';
                  if (intensity > 0) bg = `rgba(59, 130, 246, ${Math.max(intensity, 0.15)})`;
                  return (
                    <div
                      key={d}
                      className="w-5 h-5 rounded-sm"
                      style={{ backgroundColor: bg }}
                      title={`${dayNames[d]} ${h}:00 - ${val} XP`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <h3 className="text-sm font-semibold text-slate-300 p-4 pb-0">Recent Sessions</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase">Date</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase">Duration</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase">Activities</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase">XP</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase">XP/Min</th>
            </tr>
          </thead>
          <tbody>
            {sessions.slice(-20).reverse().map((s, i) => (
              <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/50">
                <td className="px-4 py-2 text-slate-300">
                  {new Date(s.startTime).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' })}
                  {' '}
                  <span className="text-slate-500">
                    {new Date(s.startTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </td>
                <td className="px-4 py-2 text-slate-400">{s.totalMinutes.toFixed(0)}m</td>
                <td className="px-4 py-2 text-slate-400">{s.activities.length}</td>
                <td className="px-4 py-2 text-blue-400">{s.totalXP}</td>
                <td className="px-4 py-2 text-emerald-400">{s.xpPerMinute.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
