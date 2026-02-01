import { useMemo } from 'react';
import FilterBar from '../components/layout/FilterBar';
import StatCard from '../components/ui/StatCard';
import PerformanceByTypeChart from '../components/charts/PerformanceByTypeChart';
import HourlyPerformanceChart from '../components/charts/HourlyPerformanceChart';
import XPDistributionChart from '../components/charts/XPDistributionChart';
import XPOverTimeChart from '../components/charts/XPOverTimeChart';
import {
  totalXP, totalMinutes, avgXPPerMinute, successRate,
  getPerformanceByHour, getXPPerMinuteDistribution, getDailyStats, percentile,
} from '../utils/analytics';
import { useActivityData } from '../hooks/useActivityData';

export default function Performance() {
  const {
    activities, filters, setTimeRange,
    courses, setCourseFilter, setTypeFilter, loading,
  } = useActivityData();

  const stats = useMemo(() => {
    const dist = getXPPerMinuteDistribution(activities);
    return {
      xp: totalXP(activities),
      minutes: totalMinutes(activities),
      xpPerMin: avgXPPerMinute(activities),
      success: successRate(activities),
      p25: percentile(dist, 25),
      p50: percentile(dist, 50),
      p75: percentile(dist, 75),
      count: activities.length,
    };
  }, [activities]);

  const hourlyData = useMemo(() => getPerformanceByHour(activities), [activities]);
  const xpDistribution = useMemo(() => getXPPerMinuteDistribution(activities), [activities]);
  const dailyStats = useMemo(() => getDailyStats(activities), [activities]);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4">Performance Analytics</h2>

      <FilterBar
        timeRange={filters.timeRange}
        onTimeRangeChange={setTimeRange}
        courses={courses}
        selectedCourses={filters.courseIds}
        onCourseChange={setCourseFilter}
        selectedTypes={filters.activityTypes}
        onTypeChange={setTypeFilter}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Activities" value={stats.count.toLocaleString()} color="blue" />
        <StatCard label="Avg XP/Min" value={stats.xpPerMin.toFixed(2)} color="green" />
        <StatCard label="Success Rate" value={`${stats.success.toFixed(0)}%`} color="purple" />
        <StatCard
          label="Time Spent"
          value={`${Math.round(stats.minutes / 60)}h`}
          subtext={`${stats.xp.toLocaleString()} XP total`}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <PerformanceByTypeChart activities={activities} />
        <HourlyPerformanceChart data={hourlyData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <XPDistributionChart values={xpDistribution} />
        <XPOverTimeChart data={dailyStats} />
      </div>
    </div>
  );
}
