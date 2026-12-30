import { defaultSettings, MAX_HISTORY_RECORDS, validateHistoryRecord, validateSavedMatrix, validateSettings } from './records';
import type { HistoryRecord, SavedMatrix, WorkspaceSettings } from '../types/workspace';

const DATABASE_NAME = 'matrix-local-workspace';
const DATABASE_VERSION = 1;
const HISTORY_STORE = 'history';
const MATRICES_STORE = 'matrices';
const SETTINGS_STORE = 'settings';
let connection: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  if (!globalThis.indexedDB) return Promise.reject(new Error('This browser does not provide IndexedDB. Local workspace storage is unavailable.'));
  if (connection) return connection;
  connection = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(HISTORY_STORE)) { const store = db.createObjectStore(HISTORY_STORE, { keyPath: 'id' }); store.createIndex('createdAt', 'createdAt'); store.createIndex('operationId', 'operationId'); }
      if (!db.objectStoreNames.contains(MATRICES_STORE)) { const store = db.createObjectStore(MATRICES_STORE, { keyPath: 'id' }); store.createIndex('name', 'name'); store.createIndex('updatedAt', 'updatedAt'); }
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
    };
    request.onsuccess = () => { const db = request.result; db.onversionchange = () => { db.close(); connection = undefined; }; resolve(db); };
    request.onerror = () => { connection = undefined; reject(request.error ?? new Error('Could not open local workspace storage.')); };
    request.onblocked = () => reject(new Error('Local workspace storage is blocked by another open tab.'));
  });
  return connection;
}
function requestValue<T>(request: IDBRequest<T>): Promise<T> { return new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error ?? new Error('Local storage request failed.')); }); }
function transactionDone(transaction: IDBTransaction): Promise<void> { return new Promise((resolve, reject) => { transaction.oncomplete = () => resolve(); transaction.onerror = () => reject(transaction.error ?? new Error('Local storage transaction failed.')); transaction.onabort = () => reject(transaction.error ?? new Error('Local storage transaction was cancelled.')); }); }
async function getAllValid<T>(storeName: string, validator: (value: unknown) => value is T): Promise<T[]> { const db = await openDatabase(); const transaction = db.transaction(storeName, 'readonly'); const request = transaction.objectStore(storeName).getAll(); const [values] = await Promise.all([requestValue(request), transactionDone(transaction)]); return (values as unknown[]).filter(validator); }

export async function listHistory(): Promise<HistoryRecord[]> { return (await getAllValid(HISTORY_STORE, validateHistoryRecord)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }
export async function getHistory(id: string): Promise<HistoryRecord | undefined> { const db = await openDatabase(); const tx = db.transaction(HISTORY_STORE, 'readonly'); const [record] = await Promise.all([requestValue(tx.objectStore(HISTORY_STORE).get(id)), transactionDone(tx)]); return validateHistoryRecord(record) ? record : undefined; }
export async function saveHistory(record: HistoryRecord): Promise<void> { if (!validateHistoryRecord(record)) throw new TypeError('Calculation history record is invalid.'); const db = await openDatabase(); const tx = db.transaction(HISTORY_STORE, 'readwrite'); const done = transactionDone(tx); const store = tx.objectStore(HISTORY_STORE); const count = await requestValue(store.count()); if (count >= MAX_HISTORY_RECORDS) { tx.abort(); await done.catch(() => undefined); throw new RangeError(`History has reached its ${MAX_HISTORY_RECORDS}-record limit. Delete records or change retention settings.`); } store.put(record); await done; }
export async function deleteHistory(ids: readonly string[]): Promise<void> { const db = await openDatabase(); const tx = db.transaction(HISTORY_STORE, 'readwrite'); const store = tx.objectStore(HISTORY_STORE); ids.forEach((id) => store.delete(id)); await transactionDone(tx); }
export async function toggleHistoryFavorite(id: string): Promise<void> { const db = await openDatabase(); const tx = db.transaction(HISTORY_STORE, 'readwrite'); const done = transactionDone(tx); const store = tx.objectStore(HISTORY_STORE); const current = await requestValue(store.get(id)); if (validateHistoryRecord(current)) store.put({ ...current, favorite: !current.favorite }); await done; }
export async function listSavedMatrices(): Promise<SavedMatrix[]> { return (await getAllValid(MATRICES_STORE, validateSavedMatrix)).sort((a, b) => a.name.localeCompare(b.name)); }
export async function saveMatrix(item: SavedMatrix): Promise<void> { if (!validateSavedMatrix(item)) throw new TypeError('Saved matrix record is invalid.'); const db = await openDatabase(); const tx = db.transaction(MATRICES_STORE, 'readwrite'); tx.objectStore(MATRICES_STORE).put(item); await transactionDone(tx); }
export async function deleteMatrices(ids: readonly string[]): Promise<void> { const db = await openDatabase(); const tx = db.transaction(MATRICES_STORE, 'readwrite'); const store = tx.objectStore(MATRICES_STORE); ids.forEach((id) => store.delete(id)); await transactionDone(tx); }
export async function toggleMatrixFavorite(id: string): Promise<void> { const db = await openDatabase(); const tx = db.transaction(MATRICES_STORE, 'readwrite'); const done = transactionDone(tx); const store = tx.objectStore(MATRICES_STORE); const current = await requestValue(store.get(id)); if (validateSavedMatrix(current)) store.put({ ...current, favorite: !current.favorite, updatedAt: new Date().toISOString() }); await done; }
export async function getWorkspaceSettings(): Promise<WorkspaceSettings> { const db = await openDatabase(); const tx = db.transaction(SETTINGS_STORE, 'readonly'); const [entry] = await Promise.all([requestValue(tx.objectStore(SETTINGS_STORE).get('workspace')), transactionDone(tx)]); return validateSettings(entry?.value) ? entry.value : defaultSettings(); }
export async function putWorkspaceSettings(settings: WorkspaceSettings): Promise<void> { if (!validateSettings(settings)) throw new TypeError('Workspace settings are invalid.'); const db = await openDatabase(); const tx = db.transaction(SETTINGS_STORE, 'readwrite'); tx.objectStore(SETTINGS_STORE).put({ key: 'workspace', value: settings }); await transactionDone(tx); }
export async function clearWorkspaceData(clearHistory = true, clearMatrices = true): Promise<void> { const db = await openDatabase(); const stores = [SETTINGS_STORE, ...(clearHistory ? [HISTORY_STORE] : []), ...(clearMatrices ? [MATRICES_STORE] : [])]; const tx = db.transaction(stores, 'readwrite'); if (clearHistory) tx.objectStore(HISTORY_STORE).clear(); if (clearMatrices) tx.objectStore(MATRICES_STORE).clear(); tx.objectStore(SETTINGS_STORE).clear(); await transactionDone(tx); }
export async function importWorkspaceRecords(history: readonly HistoryRecord[], matrices: readonly SavedMatrix[], mode: 'skip' | 'duplicate'): Promise<{ historyAdded: number; matricesAdded: number }> { if (!history.every(validateHistoryRecord) || !matrices.every(validateSavedMatrix)) throw new TypeError('Imported workspace contains invalid records.'); const db = await openDatabase(); const tx = db.transaction([HISTORY_STORE, MATRICES_STORE], 'readwrite'); const done = transactionDone(tx); const historyStore = tx.objectStore(HISTORY_STORE); const matrixStore = tx.objectStore(MATRICES_STORE); const [oldHistory, oldMatrices] = await Promise.all([requestValue(historyStore.getAll()), requestValue(matrixStore.getAll())]); const historyIds = new Set((oldHistory as HistoryRecord[]).map((item) => `${item.operationId}:${item.createdAt}:${JSON.stringify(item.result)}`)); const matrixNames = new Set((oldMatrices as SavedMatrix[]).map((item) => item.name.toLowerCase())); let historyAdded = 0; let matricesAdded = 0;
  for (const item of history) { const duplicate = historyIds.has(`${item.operationId}:${item.createdAt}:${JSON.stringify(item.result)}`); if (duplicate && mode === 'skip') continue; const next = duplicate ? { ...item, id: crypto.randomUUID() } : item; historyStore.put(next); historyIds.add(`${item.operationId}:${item.createdAt}:${JSON.stringify(item.result)}`); historyAdded += 1; }
  for (const item of matrices) { const duplicate = matrixNames.has(item.name.toLowerCase()); if (duplicate && mode === 'skip') continue; const next = duplicate ? { ...item, id: crypto.randomUUID(), name: `${item.name} (copy)` } : item; matrixStore.put(next); matrixNames.add(next.name.toLowerCase()); matricesAdded += 1; }
  await done; return { historyAdded, matricesAdded };
}
export async function workspaceCounts(): Promise<{ history: number; matrices: number }> { const db = await openDatabase(); const tx = db.transaction([HISTORY_STORE, MATRICES_STORE], 'readonly'); const [history, matrices] = await Promise.all([requestValue(tx.objectStore(HISTORY_STORE).count()), requestValue(tx.objectStore(MATRICES_STORE).count()), transactionDone(tx)]); return { history, matrices }; }
