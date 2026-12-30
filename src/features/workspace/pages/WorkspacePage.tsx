import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clearWorkspaceData, getWorkspaceSettings, putWorkspaceSettings, workspaceCounts } from '../persistence/database';
import type { WorkspaceSettings } from '../types/workspace';

export function WorkspacePage() {
  const [settings, setSettings] = useState<WorkspaceSettings>();
  const [counts, setCounts] = useState({ history: 0, matrices: 0 });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [nextSettings, nextCounts] = await Promise.all([getWorkspaceSettings(), workspaceCounts()]);
        if (active) { setSettings(nextSettings); setCounts(nextCounts); }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : 'Workspace could not be loaded.');
      }
    };
    void load();
    return () => { active = false; };
  }, []);
  const update = async (next: WorkspaceSettings) => { try { await putWorkspaceSettings(next); setSettings(next); setMessage('Workspace settings saved in this browser.'); setError(''); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Settings could not be saved.'); } };
  return <div className="workspace-page"><header className="workspace-heading"><span className="eyebrow">LOCAL WORKSPACE</span><h1>Workspace settings</h1><p>Your calculations and saved matrices remain in this browser using IndexedDB. They are not uploaded.</p></header>{settings && <section className="saved-matrix-form"><h2>Calculation history</h2><label className="workspace-check"><input type="checkbox" checked={settings.historyEnabled} onChange={(event) => void update({ ...settings, historyEnabled: event.target.checked })} /> Save successful calculations automatically</label><label>Delete history after<select value={settings.retentionDays} onChange={(event) => void update({ ...settings, retentionDays: event.target.value === 'forever' ? 'forever' : Number(event.target.value) })}><option value="forever">Keep until deleted</option><option value="30">30 days</option><option value="90">90 days</option><option value="365">1 year</option></select></label><p>Stored locally: {counts.history} history entries and {counts.matrices} saved matrices.</p><div className="workspace-inline-actions"><Link className="subtle-button" to="/history">Manage history</Link><Link className="subtle-button" to="/saved-matrices">Manage saved matrices</Link></div></section>}{error && <p className="workspace-error" role="alert">{error}</p>}{message && <p role="status">{message}</p>}<section className="workspace-import"><h2>Privacy and data</h2><p>Workspace data is stored only in this browser profile. Clearing browser site data may remove it. Export a backup before moving to another browser.</p><div className="workspace-inline-actions"><Link className="subtle-button" to="/saved-matrices">Export or restore a backup</Link><button className="subtle-button" onClick={() => { if (window.confirm('Delete all calculation history, saved matrices, and workspace settings from this browser?')) void clearWorkspaceData().then(() => { setMessage('All local workspace data was deleted.'); setSettings(undefined); setCounts({ history: 0, matrices: 0 }); }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Workspace could not be cleared.')); }}>Delete all local workspace data</button></div></section></div>;
}
