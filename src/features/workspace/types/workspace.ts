import type { ExportDocument } from '../../export/types/export';

export interface HistoryRecord extends ExportDocument { readonly id: string; readonly schemaVersion: 1; readonly createdAt: string; readonly favorite: boolean; readonly sourcePath: string; }
export type MatrixRepresentation = 'decimal' | 'exact' | 'symbolic';
export interface SavedMatrix { readonly id: string; readonly schemaVersion: 1; readonly name: string; readonly description: string; readonly tags: readonly string[]; readonly kind: 'matrix' | 'vector'; readonly representation: MatrixRepresentation; readonly values: readonly (readonly string[])[]; readonly favorite: boolean; readonly createdAt: string; readonly updatedAt: string; }
export interface WorkspaceSettings { readonly historyEnabled: boolean; readonly retentionDays: number | 'forever'; }
export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = { historyEnabled: true, retentionDays: 'forever' };
export interface WorkspaceBackup { readonly schemaVersion: 1; readonly type: 'matrix-workspace-backup'; readonly exportedAt: string; readonly history: readonly HistoryRecord[]; readonly matrices: readonly SavedMatrix[]; readonly settings: WorkspaceSettings; }
