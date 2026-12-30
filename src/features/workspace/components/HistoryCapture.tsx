import { useEffect, useRef, useState } from 'react';
import type { ExportDocument } from '../../export/types/export';
import { deleteHistory, getWorkspaceSettings, listHistory, saveHistory } from '../persistence/database';
import { makeHistoryRecord } from '../persistence/records';

export function HistoryCapture({ document }: { readonly document: ExportDocument }) {
  const signature = JSON.stringify(document, (_key, value: unknown) => typeof value === 'bigint' ? value.toString() : value);
  const previous = useRef(''); const [error, setError] = useState(''); const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (signature === previous.current) return;
    let active = true;
    void (async () => { try { const settings = await getWorkspaceSettings(); if (!settings.historyEnabled || !active) return; if (settings.retentionDays !== 'forever') { const cutoff = Date.now() - settings.retentionDays * 86_400_000; const expired = (await listHistory()).filter((record) => Date.parse(record.createdAt) < cutoff).map((record) => record.id); if (expired.length) await deleteHistory(expired); } if (!active || signature === previous.current) return; previous.current = signature; await saveHistory(makeHistoryRecord(document, window.location.pathname)); if (active) setSaved(true); } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : 'Calculation history could not be saved.'); } })();
    return () => { active = false; };
  }, [document, signature]);
  return error ? <span className="workspace-inline-error" role="status">Local history: {error}</span> : saved ? <span className="workspace-inline-saved" role="status">Saved to local history</span> : null;
}
