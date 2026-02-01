import { useState, useEffect } from 'react';
import { fetchActivities } from '../../utils/api';
import {
  getActivities,
  getActivityCount,
  getSyncState,
  updateSyncState,
  upsertActivities,
  getLatestActivityId,
  clearAllData,
  exportActivities,
  importActivities,
} from '../../utils/storage';
import type { Activity, SyncState } from '../../types/mathacademy';

export default function App() {
  const [syncState, setSyncState] = useState<SyncState>({
    lastSyncTime: null,
    totalActivities: 0,
    isSyncing: false,
  });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [todayXP, setTodayXP] = useState(0);
  const [weekXP, setWeekXP] = useState(0);

  useEffect(() => {
    loadState();
  }, []);

  async function loadState() {
    const state = await getSyncState();
    const count = await getActivityCount();
    setSyncState({ ...state, totalActivities: count });

    // Calculate today's and this week's XP
    const activities = await getActivities();
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    let tXP = 0;
    let wXP = 0;
    for (const a of activities) {
      const completed = new Date(a.completed);
      if (completed >= todayStart) tXP += a.pointsAwarded;
      if (completed >= weekStart) wXP += a.pointsAwarded;
    }
    setTodayXP(tXP);
    setWeekXP(wXP);
  }

  async function handleSync() {
    setError('');
    setStatus('Starting sync...');
    setSyncState((s) => ({ ...s, isSyncing: true }));
    await updateSyncState({ isSyncing: true });

    try {
      const latestId = await getLatestActivityId();
      const activities = await fetchActivities(
        (fetched, msg) => setStatus(`${msg} (${fetched} activities)`),
        latestId,
      );

      if (activities.length > 0) {
        await upsertActivities(activities);
        setStatus(`Synced ${activities.length} new activities`);
      } else {
        setStatus('Already up to date');
      }

      await updateSyncState({
        lastSyncTime: new Date().toISOString(),
        isSyncing: false,
        totalActivities: await getActivityCount(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sync failed';
      setError(msg);
      setStatus('');
      await updateSyncState({ isSyncing: false });
    }

    await loadState();
  }

  async function handleExport() {
    const json = await exportActivities();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mathacademy-activities-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const count = await importActivities(text);
        setStatus(`Imported ${count} activities`);
        await loadState();
      } catch {
        setError('Failed to import file');
      }
    };
    input.click();
  }

  async function handleClear() {
    if (!confirm('Clear all stored activity data?')) return;
    await clearAllData();
    setStatus('Data cleared');
    await loadState();
  }

  async function openDashboard() {
    // Store activities in browser.storage.local for the dashboard to read
    const activities = await getActivities();
    await browser.storage.local.set({ activities: JSON.stringify(activities) });
    const url = browser.runtime.getURL('/dashboard/index.html');
    await browser.tabs.create({ url });
  }

  return (
    <div className="popup">
      <div className="header">
        <span className="logo">📊</span>
        <h1>MathAcademy Tracker</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Total Activities</div>
          <div className="value">{syncState.totalActivities.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="label">Today's XP</div>
          <div className="value green">{todayXP}</div>
        </div>
        <div className="stat-card">
          <div className="label">This Week</div>
          <div className="value purple">{weekXP} XP</div>
        </div>
        <div className="stat-card">
          <div className="label">Status</div>
          <div className="value orange">{syncState.isSyncing ? 'Syncing...' : 'Ready'}</div>
        </div>
      </div>

      <div className="actions">
        <button
          className="btn btn-primary"
          onClick={handleSync}
          disabled={syncState.isSyncing}
        >
          {syncState.isSyncing ? 'Syncing...' : 'Sync Activities'}
        </button>

        <button className="btn btn-primary" onClick={openDashboard}>
          Open Dashboard
        </button>

        <div className="section-title">Data Management</div>

        <button className="btn btn-secondary" onClick={handleExport}>
          Export JSON
        </button>
        <button className="btn btn-secondary" onClick={handleImport}>
          Import JSON
        </button>
        <button className="btn btn-danger" onClick={handleClear}>
          Clear Data
        </button>
      </div>

      {status && <div className="status">{status}</div>}
      {error && <div className="status error">{error}</div>}

      {syncState.lastSyncTime && (
        <div className="last-sync">
          Last sync: {new Date(syncState.lastSyncTime).toLocaleString()}
        </div>
      )}
    </div>
  );
}
