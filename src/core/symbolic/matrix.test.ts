import { describe, expect, it } from 'vitest';
import { formatSymbolic, parseSymbolicExpression } from './expressions';
import { parseSymbolicMatrix, symbolicCharacteristicPolynomial, symbolicDeterminant, symbolicInverse, symbolicRref } from './matrix';

describe('symbolic matrices', () => {
  it('computes determinant, adjugate inverse, and characteristic polynomial', () => {
    const matrix = parseSymbolicMatrix('x 1\n1 x');
    expect(formatSymbolic(symbolicDeterminant(matrix).value)).toBe('x^2 − 1');
    expect(formatSymbolic(symbolicCharacteristicPolynomial(matrix).polynomial)).toBe('lambda^2 − 2lambda·x + x^2 − 1');
    expect(symbolicInverse(matrix).restrictions).toContain('x^2 − 1 ≠ 0');
  });
  it('reports the generic pivot assumption during symbolic RREF', () => {
    const result = symbolicRref(parseSymbolicMatrix('x 1'));
    expect(result.genericResult).toBe(true);
    expect(result.assumptions).toContain('x ≠ 0');
  });
  it('enforces square matrix order limits and dimensions', () => {
    expect(() => symbolicDeterminant(parseSymbolicMatrix('1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 1 0\n0 0 0 0 1'))).toThrow(/limited to matrices of order 4/);
    expect(() => symbolicInverse(parseSymbolicMatrix('1 2 3'))).toThrow(/square/);
    expect(formatSymbolic(parseSymbolicExpression('2/4'))).toBe('1/2');
  });
});
