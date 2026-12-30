import { describe, expect, it } from 'vitest';
import { exactAdd, exactColumnSpaceBasis, exactCross, exactDeterminant, exactDot, exactInverse, exactMultiply, exactNullSpace, exactProjection, exactRank, exactRef, exactRref, exactRowSpaceBasis, exactSubtract, exactTranspose, exactVectorAdd, exactVectorScale, exactVectorSubtract, solveExactSystem } from './linearAlgebra';
import { abs, add, compare, divide, equals, formatDecimal, formatRational, gcd, lcm, multiply, negate, parseRational, power, rational, reciprocal, subtract } from './rational';

const p = parseRational;
const matrix = (rows: readonly (readonly string[])[]) => rows.map((row) => row.map(p));
const show = (values: readonly (readonly ReturnType<typeof p>[])[]) => values.map((row) => row.map(formatRational));

describe('exact rational arithmetic', () => {
  it('normalizes signs, reduces fractions, and handles gcd/lcm', () => {
    expect(formatRational(rational(18n, -24n))).toBe('-3/4');
    expect(formatRational(rational(0n, -15n))).toBe('0');
    expect(gcd(-18n, 24n)).toBe(6n);
    expect(lcm(-6n, 8n)).toBe(24n);
  });
  it('parses integers, signed fractions, finite decimals, and scientific notation exactly', () => {
    expect(formatRational(p('-7/9'))).toBe('-7/9');
    expect(formatRational(p('0.125'))).toBe('1/8');
    expect(formatRational(p('2.75'))).toBe('11/4');
    expect(formatRational(p('1e-3'))).toBe('1/1000');
  });
  it('implements normalized arithmetic and comparison-safe equality', () => {
    expect(formatRational(add(p('1/6'), p('1/3')))).toBe('1/2');
    expect(formatRational(subtract(p('1/2'), p('3/4')))).toBe('-1/4');
    expect(formatRational(multiply(p('-2/3'), p('9/4')))).toBe('-3/2');
    expect(formatRational(divide(p('2/3'), p('-4/5')))).toBe('-5/6');
    expect(equals(p('5/10'), p('1/2'))).toBe(true);
    expect(formatRational(reciprocal(p('-2/3')))).toBe('-3/2');
    expect(formatRational(power(p('2/3'), -2))).toBe('9/4');
    expect(formatRational(negate(p('-3/5')))).toBe('3/5');
    expect(formatRational(abs(p('-3/5')))).toBe('3/5');
    expect(compare(p('1/3'), p('2/5'))).toBe(-1);
    expect(compare(p('4/6'), p('2/3'))).toBe(0);
  });
  it('rejects malformed fractions and division by zero', () => {
    expect(() => p('1/0')).toThrow(/denominator cannot be zero/);
    expect(() => p('1.2/3')).toThrow(/integer numerator/);
    expect(() => divide(p('1'), p('0'))).toThrow(/divide by zero/);
    expect(() => reciprocal(p('0'))).toThrow(/no reciprocal/);
  });
  it('supports large integers, safe JSON serialization, and exact decimal formatting', () => {
    const huge = rational(10n ** 100n + 2n, 7n);
    expect(JSON.stringify(huge)).toContain('/7');
    expect(formatDecimal(p('-1/8'), 3)).toBe('-0.125');
    expect(formatDecimal(p('1/3'), 4)).toBe('0.3333');
    expect(formatDecimal(p('7/3'), 0)).toBe('2');
    expect(() => rational(1n << 5000n)).toThrow(/bit rational limit/);
    expect(() => p('1'.repeat(1233))).toThrow(/limited to 1232/);
  });
});

describe('exact linear algebra', () => {
  it('performs matrix operations and exact vector products', () => {
    const a = matrix([['1/2', '1'], ['-1', '2']]); const b = matrix([['1/2', '0'], ['1', '-2']]);
    expect(show(exactAdd(a, b))).toEqual([['1', '1'], ['0', '0']]);
    expect(show(exactSubtract(a, b))).toEqual([['0', '1'], ['-2', '4']]);
    expect(show(exactTranspose(a))).toEqual([['1/2', '-1'], ['1', '2']]);
    expect(exactVectorScale([p('1/2'), p('-1')], p('2')).map(formatRational)).toEqual(['1', '-2']);
    expect(exactVectorAdd([p('1/2'), p('1')], [p('1/2'), p('-2')]).map(formatRational)).toEqual(['1', '-1']);
    expect(exactVectorSubtract([p('1/2'), p('1')], [p('1/2'), p('-2')]).map(formatRational)).toEqual(['0', '3']);
    expect(show(exactMultiply(a, b))).toEqual([['5/4', '-2'], ['3/2', '-4']]);
    expect(formatRational(exactDot([p('2'), p('1')], [p('1'), p('2')]))).toBe('4');
    expect(exactCross([p('1'), p('0'), p('0')], [p('0'), p('1'), p('0')]).map(formatRational)).toEqual(['0', '0', '1']);
    expect(exactProjection([p('2'), p('1')], [p('1'), p('2')]).map(formatRational)).toEqual(['4/5', '8/5']);
  });
  it('keeps exact row-reduction steps and determinant signs', () => {
    expect(show(exactRref(matrix([['1', '2'], ['2', '4']])).matrix)).toEqual([['1', '2'], ['0', '0']]);
    const stepped = exactRef(matrix([['7', '1'], ['3', '2']])); expect(stepped.steps.some((step) => step.notation.includes('3/7'))).toBe(true);
    expect(show(exactRef(matrix([['2', '1'], ['4', '3']])).matrix)).toEqual([['2', '1'], ['0', '1']]);
    expect(formatRational(exactDeterminant(matrix([['0', '1'], ['2', '3']])))).toBe('-2');
    expect(formatRational(exactDeterminant(matrix([['1/2', '1'], ['1', '3']])))).toBe('1/2');
  });
  it('reports exact rank and canonical null, row, and original-pivot column bases', () => {
    const a = matrix([['1', '2', '3'], ['2', '4', '6']]);
    expect(exactRank(a)).toBe(1);
    expect(exactNullSpace(a).map((vector) => vector.map(formatRational))).toEqual([['-2', '1', '0'], ['-3', '0', '1']]);
    expect(show(exactRowSpaceBasis(a))).toEqual([['1', '2', '3']]);
    expect(show(exactColumnSpaceBasis(a))).toEqual([['1'], ['2']]);
  });
  it('computes and verifies an exact inverse', () => {
    const a = matrix([['2', '1'], ['1', '1']]); const inverse = exactInverse(a);
    expect(show(inverse)).toEqual([['1', '-1'], ['-1', '2']]);
    expect(show(exactMultiply(a, inverse))).toEqual([['1', '0'], ['0', '1']]);
    expect(() => exactInverse(matrix([['1', '2'], ['2', '4']]))).toThrow(/singular/);
  });
  it('classifies unique, infinite, and inconsistent systems exactly', () => {
    const unique = solveExactSystem(matrix([['1', '1'], ['2', '-1']]), [p('3'), p('0')]);
    expect(unique.classification).toBe('unique'); expect(unique.particular?.map(formatRational)).toEqual(['1', '2']); expect(unique.verification).toBe('passed');
    const infinite = solveExactSystem(matrix([['1', '2', '1'], ['2', '4', '2']]), [p('3'), p('6')]);
    expect(infinite.classification).toBe('infinite'); expect(infinite.freeColumns).toEqual([1, 2]); expect(infinite.particular?.map(formatRational)).toEqual(['3', '0', '0']); expect(infinite.basis.map((vector) => vector.map(formatRational))).toEqual([['-2', '1', '0'], ['-1', '0', '1']]); expect(infinite.verification).toBe('passed');
    const none = solveExactSystem(matrix([['1', '2'], ['2', '4']]), [p('3'), p('7')]); expect(none.classification).toBe('none'); expect(none.contradiction?.row).toBe(2); expect(formatRational(none.contradiction!.value)).toBe('1');
  });
  it('solves rectangular systems and independently checks Cramer, inverse, and pivoted LU', () => {
    const a = matrix([['1', '1'], ['2', '-1'], ['3', '0']]); const b = [p('3'), p('0'), p('3')];
    expect(solveExactSystem(a, b).particular?.map(formatRational)).toEqual(['1', '2']);
    const square = matrix([['0', '1'], ['2', '3']]); const constants = [p('1'), p('5')];
    for (const method of ['cramer', 'inverse', 'lu'] as const) { const result = solveExactSystem(square, constants, method); expect(result.particular?.map(formatRational), method).toEqual(['1', '1']); expect(result.verification, method).toBe('passed'); }
  });
  it('explains when a specialized method is mathematically unavailable', () => {
    const result = solveExactSystem(matrix([['1', '1', '0'], ['0', '1', '1']]), [p('2'), p('2')], 'cramer');
    expect(result.methodAvailable).toBe(false); expect(result.methodMessage).toMatch(/square coefficient matrix/);
  });
  it('stops exact matrix work above the configured dimension ceiling', () => {
    const oversized = Array.from({ length: 13 }, (_, row) => Array.from({ length: 13 }, (_, column) => rational(BigInt(row === column ? 1 : 0))));
    expect(() => exactRank(oversized)).toThrow(/limited to 12 rows/);
  });
});
