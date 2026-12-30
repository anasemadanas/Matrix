import { describe, expect, it } from 'vitest';
import { parseSystemInput } from './parseSystemInput';

describe('system input locations and arithmetic modes', () => {
  it('preserves exact fractions and large integers', () => {
    const { a, b } = parseSystemInput([['9007199254740993', '-7/9']], ['1e-5'], 'exact');
    expect(a[0]![0]!.numerator).toBe(9007199254740993n);
    expect(a[0]![1]!.denominator).toBe(9n);
    expect(b[0]!.denominator).toBe(100000n);
  });

  it('identifies the invalid coefficient and constant', () => {
    expect(() => parseSystemInput([['1', '1/0']], ['2'], 'exact')).toThrow(/Equation 1, coefficient x2: A fraction denominator cannot be zero/);
    expect(() => parseSystemInput([['1']], ['1e'], 'decimal')).toThrow(/Equation 1, constant b: Enter a finite integer/);
    expect(() => parseSystemInput([['1/2']], ['3'], 'decimal')).toThrow(/Equation 1, coefficient x1:.*Exact or Auto/);
  });
});
