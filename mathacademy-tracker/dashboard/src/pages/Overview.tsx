import { useMemo } from 'react';
import type { Activity } from '../types';
import StatCard from '../components/ui/StatCard';
import InsightCard from '../components/ui/InsightCard';
import FilterBar from '../components/layout/FilterBar';
import XPOverTimeChart from '../components/charts/XPOverTimeChart';
import ActivityHeatmap from '../components/charts/ActivityHeatmap';
import CourseProgressChart from '../components/charts/CourseProgressChart';
import {
  totalXP, totalMinutes, avgXPPerMinute, calculateStreak,
  getDailyStats, getHeatmapData, getCourseProgress, successRate,
} from '../utils/analytics';
import { generateInsights } from '../utils/patterns';
import { useActivityData } from '../hooks/useActivityData';

export default function Overview() {
  const {
    activities, allActivities, filters, setTimeRange,
    courses, setCourseFilter, setTypeFilter, loading,
  } = useActivityData();

  const stats = useMemo(() => ({
    xp: totalXP(activities),
    minutes: totalMinutes(activities),
    xpPerMin: avgXPPerMinute(activities),
    streak: calculateStreak(allActivities),
    success: successRate(activities),
  }), [activities, allActivities]);

  const dailyStats = useMemo(() => getDailyStats(activities), [activities]);
  const heatmapData = useMemo(() => getHeatmapData(allActivities), [allActivities]);
  const courseProgress = useMemo(() => getCourseProgress(activities), [activities]);
  const insights = useMemo(() => generateInsights(allActivities), [allActivities]);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Loading...</div>;
  }

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <p className="text-lg mb-2">No activity data yet</p>
        <p className="text-sm">Use the browser extension to sync your MathAcademy activities, or import a JSON file.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4">Overview</h2>

      <FilterBar
        timeRange={filters.timeRange}
        onTimeRangeChange={setTimeRange}
        courses={courses}
        selectedCourses={filters.courseIds}
        onCourseChange={setCourseFilter}
        selectedTypes={filters.activityTypes}
        onTypeChange={setTypeFilter}
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard label="Total XP" value={stats.xp.toLocaleString()} color="blue" />
        <StatCard label="Time Spent" value={`${Math.round(stats.minutes / 60)}h ${Math.round(stats.minutes % 60)}m`} color="purple" />
        <StatCard label="XP/Min" value={stats.xpPerMin.toFixed(1)} color="green" />
        <StatCard label="Streak" value={`${stats.streak} days`} color="orange" />
        <StatCard label="Success Rate" value={`${stats.success.toFixed(0)}%`} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <XPOverTimeChart data={dailyStats} />
        <CourseProgressChart courses={courseProgress} />
      </div>

      <div className="mb-6">
        <ActivityHeatmap data={heatmapData} />
      </div>

      {insights.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {insights.map((insight, i) => (
              <InsightCard key={i} insight={insight} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
