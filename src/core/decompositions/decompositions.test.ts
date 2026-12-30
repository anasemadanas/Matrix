import { describe, expect, it } from 'vitest';
import { multiplyMatrices } from '../matrix/operations/multiply';
import { transposeMatrix } from '../matrix/operations/transpose';
import { choleskyAlgorithm } from './cholesky';
import { noPivotLUAlgorithm } from './lu/noPivotLU';
import { partialPivotLUAlgorithm } from './lu/partialPivotLU';
import { modifiedGramSchmidtAlgorithm } from './qr/modifiedGramSchmidt';
import { householderQRAlgorithm } from './qr/householderQR';
import { lowRankApproximation, svdAlgorithm } from './svd';
import { columnSpaceAlgorithm, conditionNumberAlgorithm, matrixStructureAlgorithm, nullSpaceAlgorithm, normsAlgorithm, rankAlgorithm, rowSpaceAlgorithm } from './analysis';

const residual = (a: readonly (readonly number[])[], b: readonly (readonly number[])[]) => Math.max(...a.map((row, i) => Math.max(...row.map((value, j) => Math.abs(value - b[i]![j]!)))));

describe('matrix decompositions', () => {
  it('computes both LU methods and rejects an unsupported no-pivot factorization', () => {
    const a = [[0, 2], [3, 4]]; const partial = partialPivotLUAlgorithm.execute({ matrix: a }).value;
    expect(partial.success).toBe(true); expect(residual(multiplyMatrices(partial.permutation, a), multiplyMatrices(partial.lower, partial.upper))).toBeLessThan(1e-9);
    expect(noPivotLUAlgorithm.execute({ matrix: a }).value.success).toBe(false);
    expect(noPivotLUAlgorithm.execute({ matrix: [[4, 2], [2, 3]] }).value.success).toBe(true);
  });
  it('reconstructs rectangular matrices with MGS and Householder QR', () => {
    const a = [[1, 2], [3, 4], [5, 7]];
    for (const algorithm of [modifiedGramSchmidtAlgorithm, householderQRAlgorithm]) { const result = algorithm.execute({ matrix: a }).value; expect(result.success).toBe(true); expect(residual(a, multiplyMatrices(result.q, result.r))).toBeLessThan(1e-8); }
  });
  it('accepts SPD Cholesky matrices and rejects nonsymmetric or indefinite ones', () => {
    const a = [[4, 2], [2, 3]]; const result = choleskyAlgorithm.execute({ matrix: a }).value; expect(result.success).toBe(true); expect(residual(a, multiplyMatrices(result.lower, transposeMatrix(result.lower)))).toBeLessThan(1e-9);
    expect(choleskyAlgorithm.execute({ matrix: [[1, 2], [0, 1]] }).value.success).toBe(false); expect(choleskyAlgorithm.execute({ matrix: [[1, 2], [2, 1]] }).value.success).toBe(false);
  });
  it('computes thin Jacobi SVD, singular values, and low-rank approximation', () => {
    const a = [[3, 0], [0, 2], [0, 0]]; const result = svdAlgorithm.execute({ matrix: a }).value;
    expect(result.success).toBe(true); expect(result.singularValues[0]).toBeCloseTo(3); expect(result.singularValues[1]).toBeCloseTo(2); expect(lowRankApproximation(result, 1).residual).toBeCloseTo(2); expect(residual(a, multiplyMatrices(multiplyMatrices(result.u, result.sigma), transposeMatrix(result.v)))).toBeLessThan(1e-8);
  });
  it('handles wide, zero, and rank-deficient SVD inputs with reconstruction checks', () => {
    for (const a of [[[1, 2, 3], [2, 4, 6]], [[0, 0], [0, 0]], [[1, 2], [2, 4], [3, 6]]]) {
      const result = svdAlgorithm.execute({ matrix: a }).value; expect(result.success).toBe(true); expect(residual(a, multiplyMatrices(multiplyMatrices(result.u, result.sigma), transposeMatrix(result.v)))).toBeLessThan(1e-7);
    }
  });
  it('keeps SVD rotations stable for very large finite entries', () => {
    const result = svdAlgorithm.execute({ matrix: [[1e200, 1e200], [1e200, -1e200]] }).value;
    expect(result.success).toBe(true);
    expect(result.singularValues[0]! / 1e200).toBeCloseTo(Math.SQRT2);
    const gram = multiplyMatrices(transposeMatrix(result.u), result.u);
    expect(residual(gram, [[1, 0], [0, 1]])).toBeLessThan(1e-9);
  });
  it('records bounded sweep snapshots for larger SVD inputs', () => {
    const matrix = Array.from({ length: 12 }, (_, row) => Array.from({ length: 12 }, (_, column) => row === column ? row + 1 : (row + column) / 30));
    const result = svdAlgorithm.execute({ matrix }).value;
    expect(result.solution.steps.length).toBeLessThanOrEqual(result.sweeps);
    expect(result.solution.steps.every((step) => step.operationType === 'svd-sweep')).toBe(true);
  });
});

describe('matrix analysis', () => {
  const a = [[1, 2, 3], [2, 4, 6]];
  it('finds rank, null space and original-column basis', () => {
    expect(rankAlgorithm.execute({ matrix: a }).value.rank).toBe(1);
    const nullSpace = nullSpaceAlgorithm.execute({ matrix: a }).value; expect(nullSpace.freeColumns).toEqual([1, 2]); expect(multiplyMatrices(a, nullSpace.basis!)).toEqual([[0, 0], [0, 0]]);
    expect(columnSpaceAlgorithm.execute({ matrix: a }).value.basis).toEqual([[1], [2]]);
    expect(rowSpaceAlgorithm.execute({ matrix: a }).value.basis).toHaveLength(1);
  });
  it('calculates matrix norms, independence, orthogonality and condition number', () => {
    expect(normsAlgorithm.execute({ matrix: [[1, -2], [3, 4]] }).value.values).toMatchObject({ one: 6, infinity: 7, frobenius: Math.sqrt(30) });
    expect(matrixStructureAlgorithm.execute({ matrix: [[1, 0], [0, 1]] }).value.values).toMatchObject({ orthogonal: true, linearlyIndependent: true });
    expect(conditionNumberAlgorithm.execute({ matrix: [[2, 0], [0, 1]] }).value.values?.condition).toBeCloseTo(2);
  });
});
