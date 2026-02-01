import Dexie, { type EntityTable } from 'dexie';
import type { Activity } from '../types';

const db = new Dexie('MathAcademyTracker') as Dexie & {
  activities: EntityTable<Activity, 'id'>;
};

db.version(1).stores({
  activities: 'id, type, started, completed',
});

export async function getActivities(): Promise<Activity[]> {
  return db.activities.orderBy('completed').reverse().toArray();
}

export async function upsertActivities(activities: Activity[]): Promise<void> {
  await db.activities.bulkPut(activities);
}

export async function getActivityCount(): Promise<number> {
  return db.activities.count();
}

export async function clearAllData(): Promise<void> {
  await db.activities.clear();
}

export async function importFromJson(json: string): Promise<number> {
  const activities: Activity[] = JSON.parse(json);
  await db.activities.bulkPut(activities);
  return activities.length;
}

export async function exportToJson(): Promise<string> {
  const activities = await getActivities();
  return JSON.stringify(activities, null, 2);
}

export function exportToCsv(activities: Activity[]): string {
  const headers = [
    'id', 'type', 'topic', 'course', 'points', 'pointsAwarded',
    'started', 'completed', 'durationMinutes', 'successRate',
  ];
  const rows = activities.map((a) => {
    const duration = (new Date(a.completed).getTime() - new Date(a.started).getTime()) / 60000;
    const successRate = a.points > 0 ? (a.pointsAwarded / a.points * 100).toFixed(1) : '0';
    return [
      a.id, a.type, a.topic.name ?? '', a.topic.course.name ?? '',
      a.points, a.pointsAwarded, a.started, a.completed,
      duration.toFixed(1), successRate,
    ].map((v) => `"${v}"`).join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}

export { db };
