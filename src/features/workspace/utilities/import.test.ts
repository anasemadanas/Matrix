import { describe, expect, it } from 'vitest';
import { parseCsvMatrix, parseMatrixJson } from './import';

describe('workspace matrix import', () => {
  it('parses quoted CSV entries while retaining exact text', () => { expect(parseCsvMatrix('"1/3",x\n0,2')).toEqual([['1/3', 'x'], ['0', '2']]); });
  it('rejects ragged CSV and malformed quotes', () => { expect(() => parseCsvMatrix('1,2\n3')).toThrow(); expect(() => parseCsvMatrix('"x')).toThrow(/unclosed/); });
  it('accepts JSON arrays without converting entries', () => { expect(parseMatrixJson('[["1/2","x"],["0","1"]]').values).toEqual([['1/2', 'x'], ['0', '1']]); });
});
