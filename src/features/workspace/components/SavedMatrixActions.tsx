import { useEffect, useState } from 'react';
import { listSavedMatrices, saveMatrix } from '../persistence/database';
import { makeSavedMatrix } from '../persistence/records';
import type { SavedMatrix } from '../types/workspace';

export function SavedMatrixActions({ values, onLoad }: { readonly values: readonly (readonly string[])[]; readonly onLoad: (values: readonly (readonly string[])[]) => void }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<readonly SavedMatrix[]>();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!open) return;
    let active = true;
    void listSavedMatrices().then((next) => { if (active) setItems(next); }).catch((cause: unknown) => { if (active) { setItems([]); setError(cause instanceof Error ? cause.message : 'Local workspace could not be read.'); } });
    return () => { active = false; };
  }, [open]);
  const saveCurrent = async () => {
    try { const item = makeSavedMatrix({ name, values, kind: values.length === 1 || values[0]?.length === 1 ? 'vector' : 'matrix', representation: 'decimal' }); await saveMatrix(item); setName(''); setMessage('Saved locally.'); setItems(await listSavedMatrices()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Matrix could not be saved.'); }
  };
  const load = (item: SavedMatrix) => {
    if (item.representation !== 'decimal' || item.values.some((row) => row.some((value) => value.trim() === '' || !Number.isFinite(Number(value))))) { setError('This numeric editor cannot load exact or symbolic entries without losing their representation.'); return; }
    onLoad(item.values); setMessage(`Loaded ${item.name}.`); setError('');
  };
  return <div className="saved-matrix-actions"><button type="button" className="subtle-button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>Saved matrices</button>{open && <section className="saved-matrix-picker" aria-label="Saved matrix actions"><header><strong>Local matrix library</strong><button type="button" className="icon-action" aria-label="Close saved matrix panel" onClick={() => setOpen(false)}>×</button></header><label>Save current as<input value={name} maxLength={80} onChange={(event) => setName(event.target.value)} placeholder="e.g. Transformation A" /></label><button className="subtle-button" type="button" disabled={!name.trim()} onClick={() => void saveCurrent()}>Save current matrix</button>{items === undefined ? <p role="status">Loading saved matrices…</p> : items.length ? <ul>{items.map((item) => <li key={item.id}><span><strong>{item.name}</strong><small>{item.values.length} × {item.values[0]?.length ?? 0} · {item.representation}</small></span><button className="subtle-button" type="button" onClick={() => load(item)}>Load</button></li>)}</ul> : <p>No saved matrices yet.</p>}{message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}</section>}</div>;
}
