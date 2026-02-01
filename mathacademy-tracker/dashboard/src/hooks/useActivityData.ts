import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Activity, Filters, TimeRange, ActivityType } from '../types';
import { getActivities, importFromJson } from '../utils/storage';
import { filterActivities } from '../utils/analytics';

const DEFAULT_FILTERS: Filters = {
  timeRange: 'all',
  courseIds: [],
  activityTypes: [],
  topicIds: [],
};

export function useActivityData() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getActivities();
      setActivities(data);
    } catch {
      // DB might not exist yet; try loading from browser.storage.local
      try {
        const stored = localStorage.getItem('mathacademy-activities');
        if (stored) {
          await importFromJson(stored);
          const data = await getActivities();
          setActivities(data);
        }
      } catch {
        // No data available
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const filtered = useMemo(
    () => filterActivities(activities, filters),
    [activities, filters],
  );

  const courses = useMemo(() => {
    const map = new Map<number, string>();
    for (const a of activities) {
      const id = a.topic.course.id ?? a.test.course.id;
      const name = a.topic.course.name ?? a.test.course.name;
      if (id != null && name != null) map.set(id, name);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [activities]);

  const setTimeRange = useCallback((timeRange: TimeRange) => {
    setFilters((f) => ({ ...f, timeRange }));
  }, []);

  const setCourseFilter = useCallback((courseIds: number[]) => {
    setFilters((f) => ({ ...f, courseIds }));
  }, []);

  const setTypeFilter = useCallback((activityTypes: ActivityType[]) => {
    setFilters((f) => ({ ...f, activityTypes }));
  }, []);

  return {
    activities: filtered,
    allActivities: activities,
    filters,
    setFilters,
    setTimeRange,
    setCourseFilter,
    setTypeFilter,
    courses,
    loading,
    reload: loadActivities,
  };
}
