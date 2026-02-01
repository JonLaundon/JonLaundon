import Dexie, { type EntityTable } from 'dexie';
import type { Activity, SyncState } from '../types/mathacademy';

const db = new Dexie('MathAcademyTracker') as Dexie & {
  activities: EntityTable<Activity, 'id'>;
  syncState: EntityTable<SyncState & { key: string }, 'key'>;
};

db.version(1).stores({
  activities: 'id, type, started, completed, [topic.course.id], [topic.id]',
  syncState: 'key',
});

export async function getActivities(): Promise<Activity[]> {
  return db.activities.orderBy('completed').reverse().toArray();
}

export async function getActivitiesSince(since: string): Promise<Activity[]> {
  return db.activities.where('completed').above(since).reverse().sortBy('completed');
}

export async function upsertActivities(activities: Activity[]): Promise<void> {
  await db.activities.bulkPut(activities);
}

export async function getActivityCount(): Promise<number> {
  return db.activities.count();
}

export async function getLatestActivityId(): Promise<number | undefined> {
  const latest = await db.activities.orderBy('id').last();
  return latest?.id;
}

export async function getSyncState(): Promise<SyncState> {
  const state = await db.syncState.get('main');
  return state ?? { lastSyncTime: null, totalActivities: 0, isSyncing: false };
}

export async function updateSyncState(update: Partial<SyncState>): Promise<void> {
  const current = await getSyncState();
  await db.syncState.put({ ...current, ...update, key: 'main' });
}

export async function clearAllData(): Promise<void> {
  await db.activities.clear();
  await db.syncState.clear();
}

export async function exportActivities(): Promise<string> {
  const activities = await getActivities();
  return JSON.stringify(activities, null, 2);
}

export async function importActivities(json: string): Promise<number> {
  const activities: Activity[] = JSON.parse(json);
  await upsertActivities(activities);
  return activities.length;
}

export { db };
