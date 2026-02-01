import { useMemo } from 'react';
import FilterBar from '../components/layout/FilterBar';
import StatCard from '../components/ui/StatCard';
import CourseProgressChart from '../components/charts/CourseProgressChart';
import XPOverTimeChart from '../components/charts/XPOverTimeChart';
import { getCourseProgress, getDailyStats, totalXP } from '../utils/analytics';
import { useActivityData } from '../hooks/useActivityData';

export default function Courses() {
  const { activities, filters, setTimeRange, loading } = useActivityData();

  const courseProgress = useMemo(() => getCourseProgress(activities), [activities]);
  const dailyStats = useMemo(() => getDailyStats(activities), [activities]);

  // Pace calculations
  const paceInfo = useMemo(() => {
    const last7days = activities.filter((a) => {
      const d = (Date.now() - new Date(a.completed).getTime()) / 86400000;
      return d <= 7;
    });
    const dailyAvg = totalXP(last7days) / 7;

    return courseProgress.map((c) => ({
      ...c,
      dailyAvg,
      daysActive: Math.ceil(
        (new Date(c.lastActivity).getTime() - new Date(c.firstActivity).getTime()) / 86400000,
      ) || 1,
    }));
  }, [courseProgress, activities]);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4">Course Progress</h2>

      <FilterBar
        timeRange={filters.timeRange}
        onTimeRangeChange={setTimeRange}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Courses" value={courseProgress.length} color="blue" />
        <StatCard
          label="Total XP"
          value={courseProgress.reduce((s, c) => s + c.totalXP, 0).toLocaleString()}
          color="green"
        />
        <StatCard
          label="Total Topics"
          value={courseProgress.reduce((s, c) => s + c.uniqueTopics, 0)}
          color="purple"
        />
        <StatCard
          label="Avg Success"
          value={`${(courseProgress.reduce((s, c) => s + c.avgSuccessRate, 0) / Math.max(courseProgress.length, 1)).toFixed(0)}%`}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <CourseProgressChart courses={courseProgress} />
        <XPOverTimeChart data={dailyStats} />
      </div>

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase tracking-wide">Course</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase tracking-wide">XP</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase tracking-wide">Activities</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase tracking-wide">Topics</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase tracking-wide">Success</th>
              <th className="px-4 py-3 text-left text-xs text-slate-400 uppercase tracking-wide">Active Days</th>
            </tr>
          </thead>
          <tbody>
            {paceInfo.map((course) => (
              <tr key={course.courseId} className="border-b border-slate-800 hover:bg-slate-800/50">
                <td className="px-4 py-3 text-slate-200 font-medium">{course.courseName}</td>
                <td className="px-4 py-3 text-blue-400">{course.totalXP.toLocaleString()}</td>
                <td className="px-4 py-3 text-slate-400">{course.totalActivities}</td>
                <td className="px-4 py-3 text-slate-400">{course.uniqueTopics}</td>
                <td className="px-4 py-3">
                  <span className={course.avgSuccessRate >= 100 ? 'text-emerald-400' : 'text-slate-300'}>
                    {course.avgSuccessRate.toFixed(0)}%
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">{course.daysActive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
