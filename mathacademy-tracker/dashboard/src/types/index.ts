export interface Course {
  id: number | null;
  name: string | null;
}

export interface Prerequisite {
  id: number;
  name: string;
  urlSlug: string;
}

export interface Topic {
  id: number | null;
  name: string | null;
  prerequisites?: Prerequisite[];
  course: Course;
}

export interface Test {
  id: number | null;
  name: string | null;
  timeLimit: number | null;
  questionCount: number | null;
  course: Course;
}

export interface MultistepType {
  id: number;
  name: string;
}

export interface Multistep {
  id: number;
  type: MultistepType;
}

export type ActivityType = 'Lesson' | 'Review' | 'Quiz' | 'Multistep' | 'Diagnostic';

export interface Activity {
  id: number;
  type: ActivityType;
  topicCourseId: number | null;
  locked: number | null;
  importance: number;
  reason: string | null;
  progress: number;
  points: number;
  pointsAwarded: number;
  mp: number | null;
  mpAwarded: number | null;
  mpDecayRate: number | null;
  topic: Topic;
  started: string;
  completed: string;
  timeCompletedStr: string;
  dateCompletedStr: string;
  test: Test;
  multistep?: Multistep;
  progressStr: string;
}

export type TimeRange = 'today' | '7d' | '30d' | '90d' | 'all' | 'custom';

export interface DateRange {
  start: Date;
  end: Date;
}

export interface Filters {
  timeRange: TimeRange;
  customRange?: DateRange;
  courseIds: number[];
  activityTypes: ActivityType[];
  topicIds: number[];
}

export interface DailyStats {
  date: string;
  xp: number;
  activities: number;
  minutes: number;
  lessons: number;
  reviews: number;
  quizzes: number;
}

export interface TopicStats {
  topicId: number;
  topicName: string;
  courseName: string;
  totalXP: number;
  totalPoints: number;
  successRate: number;
  avgDuration: number;
  count: number;
  lastPracticed: string;
}

export interface CourseProgress {
  courseId: number;
  courseName: string;
  totalXP: number;
  totalActivities: number;
  uniqueTopics: number;
  avgSuccessRate: number;
  firstActivity: string;
  lastActivity: string;
}

export interface SessionData {
  startTime: string;
  endTime: string;
  activities: Activity[];
  totalXP: number;
  totalMinutes: number;
  xpPerMinute: number;
}
