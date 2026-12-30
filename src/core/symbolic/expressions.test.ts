import { describe, expect, it } from 'vitest';
import { evaluateSymbolic, formatSymbolic, parseSymbolicExpression, symbolicAdd, symbolicDivide, symbolicMultiply } from './expressions';
import { formatRational, rational } from '../exact/rational';

describe('symbolic expressions', () => {
  it('parses and simplifies polynomial expressions exactly', () => {
    expect(formatSymbolic(parseSymbolicExpression('2x + 3x - 1/2'))).toBe('5x − 1/2');
    expect(formatSymbolic(parseSymbolicExpression('(x^2 - 1)/(x - 1)'))).toBe('x + 1');
  });
  it('preserves excluded denominator values after cancellation', () => {
    const value = parseSymbolicExpression('(x^2 - 1)/(x - 1)');
    expect(value.restrictions).toHaveLength(1);
    expect(formatRational(evaluateSymbolic(value, { x: rational(2n) }))).toBe('3');
    expect(() => evaluateSymbolic(value, { x: rational(1n) })).toThrow(/restriction/);
  });
  it('rejects unsafe syntax and unsupported powers', () => {
    expect(() => parseSymbolicExpression('x; globalThis.alert(1)')).toThrow();
    expect(() => parseSymbolicExpression('x^(1/2)')).toThrow();
  });
  it('keeps restrictions through arithmetic operations', () => {
    const quotient = parseSymbolicExpression('1/x');
    const sum = symbolicAdd(quotient, parseSymbolicExpression('1'));
    const product = symbolicMultiply(quotient, parseSymbolicExpression('x'));
    const division = symbolicDivide(parseSymbolicExpression('1'), parseSymbolicExpression('x'));
    expect(sum.restrictions).toHaveLength(1);
    expect(product.restrictions).toHaveLength(1);
    expect(division.restrictions).toHaveLength(1);
  });
});
