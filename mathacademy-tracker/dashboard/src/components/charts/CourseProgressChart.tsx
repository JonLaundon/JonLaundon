import type { CourseProgress } from '../../types';

interface Props {
  courses: CourseProgress[];
}

export default function CourseProgressChart({ courses }: Props) {
  const sorted = [...courses].sort((a, b) => b.totalXP - a.totalXP);
  const maxXP = Math.max(...sorted.map((c) => c.totalXP), 1);

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Course Progress</h3>
      <div className="space-y-4">
        {sorted.map((course) => (
          <div key={course.courseId}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-slate-300">{course.courseName}</span>
              <span className="text-xs text-slate-500">{course.totalXP} XP</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${(course.totalXP / maxXP) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-slate-500">
                {course.totalActivities} activities / {course.uniqueTopics} topics
              </span>
              <span className="text-[10px] text-slate-500">
                {course.avgSuccessRate.toFixed(0)}% success
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
