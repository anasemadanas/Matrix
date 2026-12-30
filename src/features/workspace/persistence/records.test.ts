import { describe, expect, it } from 'vitest';
import { makeHistoryRecord, makeSavedMatrix, parseWorkspaceBackup, validateSettings } from './records';

describe('workspace record validation', () => {
  it('preserves exact fractions and symbolic entries as strings', () => {
    const item = makeSavedMatrix({ name: 'Exact example', representation: 'exact', values: [['1/3', 'x^2'], ['0', '1']] });
    expect(item.values[0]).toEqual(['1/3', 'x^2']);
  });
  it('rejects ragged matrices and invalid settings', () => {
    expect(() => makeSavedMatrix({ name: 'bad', values: [['1'], ['2', '3']] })).toThrow(/rectangular/);
    expect(validateSettings({ historyEnabled: true, retentionDays: 0 })).toBe(false);
  });
  it('round trips a versioned backup and rejects unknown versions', () => {
    const history = makeHistoryRecord({ title: 'Add', operationId: 'matrix.addition', result: [[2]] }, '/operations/addition', new Date('2026-01-01T00:00:00.000Z'));
    const matrix = makeSavedMatrix({ name: 'A', values: [['1']] });
    const backup = { schemaVersion: 1 as const, type: 'matrix-workspace-backup' as const, exportedAt: new Date().toISOString(), history: [history], matrices: [matrix], settings: { historyEnabled: true, retentionDays: 'forever' as const } };
    expect(parseWorkspaceBackup(backup).history).toHaveLength(1);
    expect(() => parseWorkspaceBackup({ ...backup, schemaVersion: 2 })).toThrow(/unsupported schema/);
  });
});
