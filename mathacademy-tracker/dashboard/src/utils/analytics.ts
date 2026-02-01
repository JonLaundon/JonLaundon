import type {
  Activity, DailyStats, TopicStats, CourseProgress,
  SessionData, Filters, TimeRange,
} from '../types';

// --- Filtering ---

export function getDateRangeForTimeRange(timeRange: TimeRange): { start: Date; end: Date } {
  const end = new Date();
  const start = new Date();

  switch (timeRange) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      break;
    case '7d':
      start.setDate(start.getDate() - 7);
      break;
    case '30d':
      start.setDate(start.getDate() - 30);
      break;
    case '90d':
      start.setDate(start.getDate() - 90);
      break;
    case 'all':
      start.setFullYear(2000);
      break;
  }

  return { start, end };
}

export function filterActivities(activities: Activity[], filters: Filters): Activity[] {
  const { start, end } = filters.timeRange === 'custom' && filters.customRange
    ? filters.customRange
    : getDateRangeForTimeRange(filters.timeRange);

  return activities.filter((a) => {
    const completed = new Date(a.completed);
    if (completed < start || completed > end) return false;
    if (filters.courseIds.length > 0 && a.topic.course.id != null && !filters.courseIds.includes(a.topic.course.id)) return false;
    if (filters.activityTypes.length > 0 && !filters.activityTypes.includes(a.type)) return false;
    if (filters.topicIds.length > 0 && a.topic.id != null && !filters.topicIds.includes(a.topic.id)) return false;
    return true;
  });
}

// --- Duration ---

export function getDurationMinutes(a: Activity): number {
  const ms = new Date(a.completed).getTime() - new Date(a.started).getTime();
  const minutes = ms / 60000;
  // Cap at 120 min to filter out multi-day activities left open
  return Math.min(Math.max(minutes, 0), 120);
}

// --- Aggregate Stats ---

export function totalXP(activities: Activity[]): number {
  return activities.reduce((sum, a) => sum + a.pointsAwarded, 0);
}

export function totalMinutes(activities: Activity[]): number {
  return activities.reduce((sum, a) => sum + getDurationMinutes(a), 0);
}

export function avgXPPerMinute(activities: Activity[]): number {
  const mins = totalMinutes(activities);
  return mins > 0 ? totalXP(activities) / mins : 0;
}

export function successRate(activities: Activity[]): number {
  const totalPts = activities.reduce((sum, a) => sum + a.points, 0);
  const totalAwarded = activities.reduce((sum, a) => sum + a.pointsAwarded, 0);
  return totalPts > 0 ? (totalAwarded / totalPts) * 100 : 0;
}

// --- Streak ---

export function calculateStreak(activities: Activity[]): number {
  if (activities.length === 0) return 0;

  const dates = new Set(
    activities.map((a) => new Date(a.completed).toISOString().slice(0, 10)),
  );

  const sortedDates = Array.from(dates).sort().reverse();
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedDates.length; i++) {
    const expected = new Date(today);
    expected.setDate(expected.getDate() - i);
    const expectedStr = expected.toISOString().slice(0, 10);

    if (sortedDates[i] === expectedStr) {
      streak++;
    } else if (i === 0 && sortedDates[0] === new Date(today.getTime() - 86400000).toISOString().slice(0, 10)) {
      // Allow starting from yesterday
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      streak = 1;
      continue;
    } else {
      break;
    }
  }

  return streak;
}

// --- Daily Stats ---

export function getDailyStats(activities: Activity[]): DailyStats[] {
  const map = new Map<string, DailyStats>();

  for (const a of activities) {
    const date = new Date(a.completed).toISOString().slice(0, 10);
    const existing = map.get(date) ?? {
      date, xp: 0, activities: 0, minutes: 0, lessons: 0, reviews: 0, quizzes: 0,
    };

    existing.xp += a.pointsAwarded;
    existing.activities += 1;
    existing.minutes += getDurationMinutes(a);
    if (a.type === 'Lesson') existing.lessons++;
    if (a.type === 'Review') existing.reviews++;
    if (a.type === 'Quiz') existing.quizzes++;

    map.set(date, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

// --- Heatmap Data ---

export function getHeatmapData(activities: Activity[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const a of activities) {
    const date = new Date(a.completed).toISOString().slice(0, 10);
    map.set(date, (map.get(date) ?? 0) + a.pointsAwarded);
  }
  return map;
}

// --- Topic Stats ---

export function getTopicStats(activities: Activity[]): TopicStats[] {
  const map = new Map<number, { activities: Activity[] }>();

  for (const a of activities) {
    if (a.topic.id == null) continue;
    const existing = map.get(a.topic.id) ?? { activities: [] };
    existing.activities.push(a);
    map.set(a.topic.id, existing);
  }

  return Array.from(map.entries()).map(([topicId, { activities: acts }]) => {
    const totalPts = acts.reduce((s, a) => s + a.points, 0);
    const totalAwarded = acts.reduce((s, a) => s + a.pointsAwarded, 0);
    const totalDur = acts.reduce((s, a) => s + getDurationMinutes(a), 0);

    return {
      topicId,
      topicName: acts[0].topic.name ?? 'Unknown',
      courseName: acts[0].topic.course.name ?? 'Unknown',
      totalXP: totalAwarded,
      totalPoints: totalPts,
      successRate: totalPts > 0 ? (totalAwarded / totalPts) * 100 : 0,
      avgDuration: acts.length > 0 ? totalDur / acts.length : 0,
      count: acts.length,
      lastPracticed: acts.sort((a, b) =>
        new Date(b.completed).getTime() - new Date(a.completed).getTime()
      )[0].completed,
    };
  });
}

// --- Course Progress ---

export function getCourseProgress(activities: Activity[]): CourseProgress[] {
  const map = new Map<number, Activity[]>();

  for (const a of activities) {
    const courseId = a.topic.course.id ?? a.test.course.id;
    if (courseId == null) continue;
    const existing = map.get(courseId) ?? [];
    existing.push(a);
    map.set(courseId, existing);
  }

  return Array.from(map.entries()).map(([courseId, acts]) => {
    const uniqueTopics = new Set(acts.map((a) => a.topic.id).filter((id) => id != null));
    const totalPts = acts.reduce((s, a) => s + a.points, 0);
    const totalAwarded = acts.reduce((s, a) => s + a.pointsAwarded, 0);
    const sorted = acts.sort((a, b) =>
      new Date(a.completed).getTime() - new Date(b.completed).getTime()
    );

    const courseName = acts[0].topic.course.name ?? acts[0].test.course.name ?? 'Unknown';

    return {
      courseId,
      courseName,
      totalXP: totalAwarded,
      totalActivities: acts.length,
      uniqueTopics: uniqueTopics.size,
      avgSuccessRate: totalPts > 0 ? (totalAwarded / totalPts) * 100 : 0,
      firstActivity: sorted[0].completed,
      lastActivity: sorted[sorted.length - 1].completed,
    };
  });
}

// --- Session Analysis ---

const SESSION_GAP_MINUTES = 30;

export function getSessions(activities: Activity[]): SessionData[] {
  if (activities.length === 0) return [];

  const sorted = [...activities].sort(
    (a, b) => new Date(a.started).getTime() - new Date(b.started).getTime(),
  );

  const sessions: SessionData[] = [];
  let currentSession: Activity[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prevEnd = new Date(sorted[i - 1].completed).getTime();
    const currStart = new Date(sorted[i].started).getTime();
    const gapMinutes = (currStart - prevEnd) / 60000;

    if (gapMinutes > SESSION_GAP_MINUTES) {
      sessions.push(buildSession(currentSession));
      currentSession = [sorted[i]];
    } else {
      currentSession.push(sorted[i]);
    }
  }

  if (currentSession.length > 0) {
    sessions.push(buildSession(currentSession));
  }

  return sessions;
}

function buildSession(activities: Activity[]): SessionData {
  const xp = activities.reduce((s, a) => s + a.pointsAwarded, 0);
  const startTime = activities[0].started;
  const endTime = activities[activities.length - 1].completed;
  const minutes = (new Date(endTime).getTime() - new Date(startTime).getTime()) / 60000;

  return {
    startTime,
    endTime,
    activities,
    totalXP: xp,
    totalMinutes: Math.max(minutes, 1),
    xpPerMinute: minutes > 0 ? xp / minutes : 0,
  };
}

// --- Performance by Hour ---

export function getPerformanceByHour(activities: Activity[]): { hour: number; xpPerMin: number; count: number }[] {
  const hourMap = new Map<number, { totalXP: number; totalMin: number; count: number }>();

  for (const a of activities) {
    const hour = new Date(a.completed).getHours();
    const existing = hourMap.get(hour) ?? { totalXP: 0, totalMin: 0, count: 0 };
    existing.totalXP += a.pointsAwarded;
    existing.totalMin += getDurationMinutes(a);
    existing.count++;
    hourMap.set(hour, existing);
  }

  return Array.from({ length: 24 }, (_, h) => {
    const data = hourMap.get(h);
    return {
      hour: h,
      xpPerMin: data && data.totalMin > 0 ? data.totalXP / data.totalMin : 0,
      count: data?.count ?? 0,
    };
  });
}

// --- XP per minute distribution ---

export function getXPPerMinuteDistribution(activities: Activity[]): number[] {
  return activities
    .map((a) => {
      const min = getDurationMinutes(a);
      return min > 0 ? a.pointsAwarded / min : 0;
    })
    .filter((v) => v > 0 && v < 50); // filter extreme outliers
}

// --- Percentiles ---

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (idx - lower);
}
