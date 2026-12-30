import { validateSavedMatrix } from '../persistence/records';
import type { SavedMatrix } from '../types/workspace';

export function parseCsvMatrix(text: string): readonly (readonly string[])[] {
  if (text.length > 512_000) throw new RangeError('CSV file exceeds the 512 KB import limit.');
  const rows: string[][] = []; let row: string[] = []; let field = ''; let quoted = false;
  for (let index = 0; index < text.length; index += 1) { const character = text[index]!; if (quoted) { if (character === '"' && text[index + 1] === '"') { field += '"'; index += 1; } else if (character === '"') quoted = false; else field += character; } else if (character === '"' && field === '') quoted = true; else if (character === ',') { row.push(field); field = ''; } else if (character === '\n' || character === '\r') { if (character === '\r' && text[index + 1] === '\n') index += 1; row.push(field); field = ''; if (row.some((cell) => cell.length) || row.length > 1) rows.push(row); row = []; } else field += character; }
  if (quoted) throw new TypeError('CSV contains an unclosed quoted field.');
  row.push(field); if (row.some((cell) => cell.length) || row.length > 1) rows.push(row);
  if (!rows.length || rows.length > 100 || rows[0]!.length < 1 || rows.some((item) => item.length !== rows[0]!.length) || rows.length * rows[0]!.length > 10_000 || rows.flat().some((cell) => cell.length > 2500)) throw new TypeError('CSV must contain a nonempty rectangular matrix of at most 10,000 cells.');
  return rows;
}
export function parseMatrixJson(text: string): { readonly values: readonly (readonly string[])[]; readonly saved?: SavedMatrix } {
  if (text.length > 512_000) throw new RangeError('JSON file exceeds the 512 KB import limit.');
  const value: unknown = JSON.parse(text);
  if (validateSavedMatrix(value)) return { values: value.values, saved: value };
  const candidate = value && typeof value === 'object' && 'result' in value ? (value as { result?: unknown }).result : value;
  if (!Array.isArray(candidate) || !candidate.length || !candidate.every(Array.isArray) || candidate.length > 100 || candidate.some((row) => row.length !== candidate[0]!.length || !row.every((cell: unknown) => ['string', 'number', 'bigint'].includes(typeof cell)))) throw new TypeError('JSON must contain a saved matrix or rectangular array of scalar entries.');
  const values = candidate.map((row: unknown[]) => row.map(String));
  if (values.flat().length > 10_000 || values.flat().some((entry: string) => entry.length > 2500)) throw new RangeError('JSON matrix exceeds the supported size.');
  return { values };
}
