import type { ExportDocument } from '../../export/types/export';
import { DEFAULT_WORKSPACE_SETTINGS, type HistoryRecord, type MatrixRepresentation, type SavedMatrix, type WorkspaceBackup, type WorkspaceSettings } from '../types/workspace';

export const MAX_HISTORY_RECORDS = 500;
export const MAX_RECORD_BYTES = 512_000;
export const MAX_MATRIX_CELLS = 10_000;
const byteLength = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).length;
function serializable<T>(value: T): T { return JSON.parse(JSON.stringify(value, (_key, item: unknown) => typeof item === 'bigint' ? item.toString() : item)) as T; }
export function makeHistoryRecord(document: ExportDocument, sourcePath: string, now = new Date()): HistoryRecord {
  const data = serializable(document);
  const record: HistoryRecord = { ...data, id: crypto.randomUUID(), schemaVersion: 1, createdAt: now.toISOString(), favorite: false, sourcePath: /^\/[a-z0-9/_-]*$/i.test(sourcePath) ? sourcePath : '/' };
  if (byteLength(record) > MAX_RECORD_BYTES) throw new RangeError('Calculation is too large to save in local history.');
  return record;
}
export function validateHistoryRecord(value: unknown): value is HistoryRecord {
  if (!value || typeof value !== 'object') return false;
  try { const record = value as Partial<HistoryRecord>; return record.schemaVersion === 1 && typeof record.id === 'string' && typeof record.operationId === 'string' && typeof record.title === 'string' && typeof record.createdAt === 'string' && Number.isFinite(Date.parse(record.createdAt)) && typeof record.favorite === 'boolean' && typeof record.sourcePath === 'string' && byteLength(value) <= MAX_RECORD_BYTES; } catch { return false; }
}
export function makeSavedMatrix(input: { readonly name: string; readonly values: readonly (readonly string[])[]; readonly representation?: MatrixRepresentation; readonly kind?: 'matrix' | 'vector'; readonly description?: string; readonly tags?: readonly string[] }, now = new Date()): SavedMatrix {
  const { values } = input; const columns = values[0]?.length ?? 0;
  if (!values.length || !columns || values.length > 100 || columns > 100 || values.some((row) => row.length !== columns) || values.flat().some((entry) => typeof entry !== 'string' || entry.length > 2500) || values.length * columns > MAX_MATRIX_CELLS) throw new TypeError('Saved data must be a nonempty rectangular matrix with at most 10,000 cells.');
  const name = input.name.trim(); const description = input.description?.trim() ?? ''; const tags = [...new Set((input.tags ?? []).map((tag) => tag.trim()).filter(Boolean))];
  if (!name || name.length > 80 || description.length > 500 || tags.length > 8 || tags.some((tag) => tag.length > 24)) throw new TypeError('Name, description, or tags exceed their allowed limits.');
  const item: SavedMatrix = { id: crypto.randomUUID(), schemaVersion: 1, name, description, tags, kind: input.kind ?? 'matrix', representation: input.representation ?? 'decimal', values: values.map((row) => [...row]), favorite: false, createdAt: now.toISOString(), updatedAt: now.toISOString() };
  if (byteLength(item) > MAX_RECORD_BYTES) throw new RangeError('Saved matrix is too large for local storage.');
  return item;
}
export function validateSavedMatrix(value: unknown): value is SavedMatrix {
  if (!value || typeof value !== 'object') return false; const item = value as Partial<SavedMatrix>;
  if (item.schemaVersion !== 1 || typeof item.id !== 'string' || typeof item.name !== 'string' || !item.name.trim() || typeof item.description !== 'string' || !Array.isArray(item.tags) || !Array.isArray(item.values) || !['decimal', 'exact', 'symbolic'].includes(String(item.representation)) || !['matrix', 'vector'].includes(String(item.kind)) || typeof item.favorite !== 'boolean' || typeof item.createdAt !== 'string' || typeof item.updatedAt !== 'string') return false;
  try { makeSavedMatrix({ name: item.name, description: item.description, tags: item.tags, values: item.values, representation: item.representation, kind: item.kind }); return byteLength(value) <= MAX_RECORD_BYTES; } catch { return false; }
}
export function validateSettings(value: unknown): value is WorkspaceSettings { if (!value || typeof value !== 'object') return false; const settings = value as WorkspaceSettings; return typeof settings.historyEnabled === 'boolean' && (settings.retentionDays === 'forever' || (typeof settings.retentionDays === 'number' && Number.isInteger(settings.retentionDays) && settings.retentionDays >= 1 && settings.retentionDays <= 3650)); }
export function parseWorkspaceBackup(value: unknown): WorkspaceBackup {
  if (!value || typeof value !== 'object') throw new TypeError('Invalid workspace backup.'); const backup = value as Partial<WorkspaceBackup>;
  if (backup.schemaVersion !== 1 || backup.type !== 'matrix-workspace-backup' || !Array.isArray(backup.history) || !Array.isArray(backup.matrices) || !backup.history.every(validateHistoryRecord) || !backup.matrices.every(validateSavedMatrix) || !validateSettings(backup.settings)) throw new TypeError('Backup is invalid or uses an unsupported schema version.');
  if (backup.history.length > MAX_HISTORY_RECORDS) throw new RangeError(`Backup contains more than ${MAX_HISTORY_RECORDS} history records.`);
  return backup as WorkspaceBackup;
}
export function defaultSettings(): WorkspaceSettings { return { ...DEFAULT_WORKSPACE_SETTINGS }; }
