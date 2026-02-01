import type { TimeRange, ActivityType } from '../../types';

interface FilterBarProps {
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  courses?: { id: number; name: string }[];
  selectedCourses?: number[];
  onCourseChange?: (ids: number[]) => void;
  activityTypes?: ActivityType[];
  selectedTypes?: ActivityType[];
  onTypeChange?: (types: ActivityType[]) => void;
}

const timeRanges: { value: TimeRange; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: 'all', label: 'All Time' },
];

const allTypes: ActivityType[] = ['Lesson', 'Review', 'Quiz', 'Multistep'];

export default function FilterBar({
  timeRange,
  onTimeRangeChange,
  courses,
  selectedCourses,
  onCourseChange,
  selectedTypes,
  onTypeChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-6">
      <div className="flex rounded-lg overflow-hidden border border-slate-700">
        {timeRanges.map((tr) => (
          <button
            key={tr.value}
            onClick={() => onTimeRangeChange(tr.value)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              timeRange === tr.value
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {tr.label}
          </button>
        ))}
      </div>

      {courses && courses.length > 1 && onCourseChange && (
        <select
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300"
          value={selectedCourses?.length === 1 ? selectedCourses[0] : ''}
          onChange={(e) => {
            const val = e.target.value;
            onCourseChange(val ? [Number(val)] : []);
          }}
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      )}

      {onTypeChange && (
        <div className="flex gap-1">
          {allTypes.map((type) => (
            <button
              key={type}
              onClick={() => {
                const current = selectedTypes ?? [];
                const next = current.includes(type)
                  ? current.filter((t) => t !== type)
                  : [...current, type];
                onTypeChange(next);
              }}
              className={`px-2 py-1 text-xs rounded-md transition-colors ${
                selectedTypes?.includes(type)
                  ? 'bg-blue-600/30 text-blue-400 border border-blue-500/50'
                  : 'bg-slate-800 text-slate-500 border border-slate-700'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
