import { describe, expect, it } from 'vitest';
import { matricesEqual } from '../../matrix/operations/equals';
import { multiplyMatrices } from '../../matrix/operations/multiply';
import { cofactorExpansionAlgorithm } from './cofactorExpansionAlgorithm';
import { rowReductionDeterminantAlgorithm } from './rowReductionDeterminantAlgorithm';
import { luDeterminantAlgorithm } from './luDeterminantAlgorithm';
import { determinantRegistry } from './registry';
import type { DeterminantInput } from './types';

const methods = [cofactorExpansionAlgorithm, rowReductionDeterminantAlgorithm, luDeterminantAlgorithm] as const;
const tolerance = 1e-9;

describe('determinant algorithms', () => {
  it.each([
    { matrix: [[-3]], expected: -3 },
    { matrix: [[1, 2], [3, 4]], expected: -2 },
    { matrix: [[6, 1, 1], [4, -2, 5], [2, 8, 7]], expected: -306 },
    { matrix: [[0, 1, 0], [0, 0, 2], [3, 4, 5]], expected: 6 },
    { matrix: [[2, 0, 0, 0], [1, -1, 0, 0], [3, 2, 3, 0], [1, 1, 1, 4]], expected: -24 },
    { matrix: [[1, 2], [2, 4]], expected: 0 },
    { matrix: [[0, 1], [2, 3]], expected: -2 },
    { matrix: [[1.5, 2], [3, -1]], expected: -7.5 },
    { matrix: [[1, 2, 3], [1, 2, 3], [0, 1, 1]], expected: 0 },
  ])('computes determinant for $matrix as $expected with every method', ({ matrix, expected }) => {
    for (const algorithm of methods) {
      const { value } = algorithm.execute({ matrix });
      expect(value.value).toBeCloseTo(expected, 8);
      expect(value.method).toBe(algorithm.descriptor.id === 'determinant.cofactor-expansion' ? 'cofactor-expansion' : algorithm.descriptor.id === 'determinant.row-reduction' ? 'row-reduction' : 'lu-decomposition');
      expect(value.originalMatrix).toEqual(matrix);
      expect(value.explanation).toContain(String(expected));
    }
  });

  it('agrees across all three methods within the configured tolerance', () => {
    const cases = [[[2, -1, 3], [0.5, 4, 1], [2, 0, -2]], [[0, 1, 2], [2, 3, 1], [1, 0, 4]], [[1, 2], [2, 4]]] as const;
    for (const matrix of cases) {
      const values = methods.map((algorithm) => algorithm.execute({ matrix, tolerance }).value.value);
      expect(values[1]).toBeCloseTo(values[0]!, 8);
      expect(values[2]).toBeCloseTo(values[0]!, 8);
    }
  });

  it('supports selected row and selected column cofactor expansions', () => {
    const matrix = [[1, 0, 2], [0, 3, 0], [4, 0, 5]];
    const rowResult = cofactorExpansionAlgorithm.execute({ matrix, expansion: { axis: 'row', index: 2 } }).value;
    const columnResult = cofactorExpansionAlgorithm.execute({ matrix, expansion: { axis: 'column', index: 2 } }).value;
    expect(rowResult.value).toBe(-9);
    expect(columnResult.value).toBe(-9);
    expect(rowResult.solution.steps.some((step) => step.operationType === 'cofactor-expansion' && step.before?.[1]?.[1] === 3)).toBe(true);
    expect(columnResult.solution.steps.some((step) => step.operationType === 'cofactor-expansion' && step.metadata?.column === 2)).toBe(true);
  });

  it('automatically expands along a row or column with the most zeros', () => {
    const matrix = [[1, 0, 0], [2, 3, 4], [5, 6, 7]];
    const result = cofactorExpansionAlgorithm.execute({ matrix, expansion: 'auto' }).value;
    const rootExpansion = result.solution.steps.filter((step) => step.operationType === 'cofactor-expansion' && JSON.stringify(step.before) === JSON.stringify(matrix));
    expect(rootExpansion).toHaveLength(3);
    expect(rootExpansion.map((step) => step.metadata?.row)).toEqual([1, 1, 1]);
    expect(result.value).toBeCloseTo(-3, 10);
  });

  it('rejects non-square matrices and invalid cofactor selection', () => {
    const input: DeterminantInput = { matrix: [[1, 2, 3], [4, 5, 6]] };
    for (const algorithm of methods) {
      expect(algorithm.validate(input)[0]).toMatch(/square/);
      expect(() => algorithm.execute(input)).toThrow(/square/);
    }
    expect(cofactorExpansionAlgorithm.validate({ matrix: [[1, 2], [3, 4]], expansion: { axis: 'row', index: 3 } })).toHaveLength(1);
    expect(rowReductionDeterminantAlgorithm.validate({ matrix: [[1]], tolerance: -1 })).toHaveLength(1);
  });

  it('accounts for determinant signs from row swaps and preserves row replacement factors', () => {
    const result = rowReductionDeterminantAlgorithm.execute({ matrix: [[0, 1], [2, 3]] }).value;
    expect(result.value).toBe(-2);
    expect(result.solution.steps.find((step) => step.operationType === 'row-swap')?.metadata?.determinantEffect).toBe(-1);
    expect(result.solution.steps.filter((step) => step.operationType === 'row-replacement').every((step) => step.metadata?.determinantEffect === 1)).toBe(true);
  });

  it('returns LU factors satisfying P·A = L·U and reports permutation sign', () => {
    const matrix = [[0, 1, 2], [2, 3, 1], [1, 0, 4]];
    const result = luDeterminantAlgorithm.execute({ matrix }).value;
    const permuted = multiplyMatrices(result.factors!.permutation, matrix);
    const product = multiplyMatrices(result.factors!.lower, result.factors!.upper);
    expect(matricesEqual(permuted, product, tolerance)).toBe(true);
    expect(result.value).toBeCloseTo(-13, 9);
    expect(result.solution.steps.at(-1)?.metadata?.permutationSign).toBe(1);
  });

  it('does not discard a very small nonzero determinant when tolerance is zero', () => {
    const matrix = [[1e-12]];
    for (const algorithm of methods) expect(algorithm.execute({ matrix, tolerance: 0 }).value.value).toBe(1e-12);
    expect(cofactorExpansionAlgorithm.execute({ matrix }).value.warnings.length).toBe(1);
  });

  it('warns when row methods classify a tolerance-level pivot as zero', () => {
    for (const algorithm of [rowReductionDeterminantAlgorithm, luDeterminantAlgorithm]) {
      const result = algorithm.execute({ matrix: [[1e-12]], tolerance: 1e-10 }).value;
      expect(result.value).toBe(0);
      expect(result.warnings[0]).toContain('within tolerance');
    }
  });

  it('reports arithmetic overflow instead of silently presenting it as a finite result', () => {
    for (const algorithm of methods) {
      const result = algorithm.execute({ matrix: [[1e308, 0], [0, 1e308]] }).value;
      expect(Number.isFinite(result.value)).toBe(false);
      expect(result.warnings.some((warning) => warning.includes('overflowed'))).toBe(true);
    }
  });

  it('registers each selectable determinant method independently', () => {
    expect(determinantRegistry.forOperation('determinant')).toHaveLength(3);
    expect(determinantRegistry.get(cofactorExpansionAlgorithm.descriptor.id)).toBe(cofactorExpansionAlgorithm);
  });
});
