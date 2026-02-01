import type { Activity } from '../types/mathacademy';

const DELAY_MS = 500;
const PAGE_SIZE = 100;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function detectHostname(): string {
  // Default to www subdomain
  return 'https://www.mathacademy.com';
}

export async function fetchActivities(
  onProgress?: (fetched: number, status: string) => void,
  sinceId?: number,
): Promise<Activity[]> {
  const baseUrl = detectHostname();
  const allActivities: Activity[] = [];
  const seenIds = new Set<number>();
  let page = 0;
  let hasMore = true;

  while (hasMore) {
    onProgress?.(allActivities.length, `Fetching page ${page + 1}...`);

    const url = new URL(`${baseUrl}/api/v3/my-activities`);
    url.searchParams.set('limit', String(PAGE_SIZE));
    url.searchParams.set('offset', String(page * PAGE_SIZE));

    try {
      const response = await fetch(url.toString(), {
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`);
      }

      const data: Activity[] = await response.json();

      if (!data || data.length === 0) {
        hasMore = false;
        break;
      }

      for (const activity of data) {
        if (seenIds.has(activity.id)) continue;

        // Stop if we've reached already-synced data
        if (sinceId && activity.id <= sinceId) {
          hasMore = false;
          break;
        }

        seenIds.add(activity.id);
        allActivities.push(activity);
      }

      if (data.length < PAGE_SIZE) {
        hasMore = false;
      } else {
        page++;
        await delay(DELAY_MS);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      onProgress?.(allActivities.length, `Error: ${message}`);
      throw error;
    }
  }

  onProgress?.(allActivities.length, 'Done');
  return allActivities;
}
