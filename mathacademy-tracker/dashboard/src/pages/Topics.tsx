import { useMemo, useState } from 'react';
import FilterBar from '../components/layout/FilterBar';
import TopicScatterChart from '../components/charts/TopicScatterChart';
import { getTopicStats } from '../utils/analytics';
import { useActivityData } from '../hooks/useActivityData';
import type { TopicStats } from '../types';

type SortKey = 'topicName' | 'successRate' | 'avgDuration' | 'count' | 'totalXP';

export default function Topics() {
  const {
    activities, filters, setTimeRange,
    courses, setCourseFilter, loading,
  } = useActivityData();

  const [sortKey, setSortKey] = useState<SortKey>('count');
  const [sortAsc, setSortAsc] = useState(false);
  const [tab, setTab] = useState<'all' | 'struggling' | 'strong'>('all');

  const topicStats = useMemo(() => getTopicStats(activities), [activities]);

  const filtered = useMemo(() => {
    let items = [...topicStats];
    if (tab === 'struggling') {
      items = items.filter((t) => t.successRate < 80 && t.count >= 2);
    } else if (tab === 'strong') {
      items = items.filter((t) => t.successRate >= 120 && t.count >= 2);
    }
    items.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortAsc ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });
    return items;
  }, [topicStats, sortKey, sortAsc, tab]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4">Topic Analysis</h2>

      <FilterBar
        timeRange={filters.timeRange}
        onTimeRangeChange={setTimeRange}
        courses={courses}
        selectedCourses={filters.courseIds}
        onCourseChange={setCourseFilter}
      />

      <div className="mb-6">
        <TopicScatterChart data={topicStats} />
      </div>

      <div className="flex gap-2 mb-4">
        {(['all', 'struggling', 'strong'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
              tab === t ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {t === 'all' ? 'All Topics' : t === 'struggling' ? 'Struggling' : 'Strong'}
          </button>
        ))}
        <span className="text-xs text-slate-500 self-center ml-2">{filtered.length} topics</span>
      </div>

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              {[
                { key: 'topicName' as SortKey, label: 'Topic' },
                { key: 'successRate' as SortKey, label: 'Success' },
                { key: 'avgDuration' as SortKey, label: 'Avg Time' },
                { key: 'count' as SortKey, label: 'Count' },
                { key: 'totalXP' as SortKey, label: 'XP' },
              ].map(({ key, label }) => (
                <th
                  key={key}
                  onClick={() => handleSort(key)}
                  className="px-4 py-3 text-left text-xs text-slate-400 uppercase tracking-wide cursor-pointer hover:text-slate-200"
                >
                  {label} {sortKey === key ? (sortAsc ? '\u2191' : '\u2193') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 100).map((topic) => (
              <tr key={topic.topicId} className="border-b border-slate-800 hover:bg-slate-800/50">
                <td className="px-4 py-2">
                  <div className="text-slate-200">{topic.topicName}</div>
                  <div className="text-[10px] text-slate-500">{topic.courseName}</div>
                </td>
                <td className="px-4 py-2">
                  <span className={topic.successRate < 70 ? 'text-red-400' : topic.successRate >= 120 ? 'text-emerald-400' : 'text-slate-300'}>
                    {topic.successRate.toFixed(0)}%
                  </span>
                </td>
                <td className="px-4 py-2 text-slate-400">{topic.avgDuration.toFixed(1)}m</td>
                <td className="px-4 py-2 text-slate-400">{topic.count}</td>
                <td className="px-4 py-2 text-blue-400">{topic.totalXP}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
