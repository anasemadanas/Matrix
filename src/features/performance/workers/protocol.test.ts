import { describe, expect, it } from 'vitest';
import { runWorkerCalculation } from './runWorkerCalculation';
import { formatRational, parseRational } from '../../../core/exact/rational';

describe('worker calculation protocol', () => {
  it('matches the registered SVD and reports measured sweep progress', () => {
    const progress: number[] = [];
    const result = runWorkerCalculation({ requestId: 'svd-1', operation: 'svd', matrix: [[4, 1], [2, 3]] }, (message) => progress.push(message.completed));
    expect(result.kind).toBe('svd');
    expect(result.success).toBe(true);
    expect(result.maxResidual).toBeLessThan(1e-8);
    expect(progress.length).toBeGreaterThan(0);
  });
  it('keeps exact system values as fraction strings across the worker boundary', () => {
    const result = runWorkerCalculation({ requestId: 'exact-1', operation: 'exact-system', coefficients: [['1', '1'], ['2', '-1']], constants: ['1/3', '0'], method: 'gauss-jordan' });
    expect(result.particular).toEqual(['1/9', '2/9']);
    expect(formatRational(parseRational(result.particular![0]!))).toBe('1/9');
    expect(formatRational(parseRational(result.particular![1]!))).toBe('2/9');
  });
  it('keeps symbolic restrictions in the response', () => {
    const result = runWorkerCalculation({ requestId: 'symbolic-1', operation: 'symbolic-expression', expression: '(x^2-1)/(x-1)' });
    expect(result.expression).toBe('x + 1');
    expect(result.restrictions).toContain('x − 1 ≠ 0');
  });
  it('returns a clear error for unsupported resource limits', () => {
    expect(() => runWorkerCalculation({ requestId: 'limit', operation: 'svd', matrix: Array.from({ length: 101 }, () => Array(101).fill(1)) })).toThrow(/32 × 32/);
  });
});
