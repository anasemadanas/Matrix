import { describe, expect, it } from 'vitest';
import { matricesEqual } from '../../matrix/operations/equals';
import { verifyInverse } from './verifyInverse';
import { gaussJordanInverseAlgorithm } from './gaussJordanInverseAlgorithm';
import { adjugateInverseAlgorithm } from './adjugateInverseAlgorithm';
import { luInverseAlgorithm } from './luInverseAlgorithm';
import { inverseRegistry } from './registry';

const methods = [gaussJordanInverseAlgorithm, adjugateInverseAlgorithm, luInverseAlgorithm] as const;
const tolerance = 1e-8;

describe('inverse algorithms', () => {
  it.each([
    { matrix: [[2]], expected: [[0.5]] },
    { matrix: [[1, 0], [0, 1]], expected: [[1, 0], [0, 1]] },
    { matrix: [[4, 7], [2, 6]], expected: [[0.6, -0.7], [-0.2, 0.4]] },
    { matrix: [[1, 2, 3], [0, 1, 4], [5, 6, 0]], expected: [[-24, 18, 5], [20, -15, -4], [-5, 4, 1]] },
    { matrix: [[2, 0, 0, 0], [0, -4, 0, 0], [0, 0, 0.5, 0], [0, 0, 0, 1]], expected: [[0.5, 0, 0, 0], [0, -0.25, 0, 0], [0, 0, 2, 0], [0, 0, 0, 1]] },
    { matrix: [[0, 2], [1, 3]], expected: [[-1.5, 1], [0.5, 0]] },
    { matrix: [[1.5, 2], [-3, 1]], expected: [[1 / 7.5, -2 / 7.5], [0.4, 0.2]] },
  ])('computes inverse of $matrix with all registered methods', ({ matrix, expected }) => {
    for (const algorithm of methods) {
      const result = algorithm.execute({ matrix, tolerance }).value;
      expect(result.inverseMatrix).not.toBeNull();
      expect(matricesEqual(result.inverseMatrix!, expected, tolerance), JSON.stringify({ method: algorithm.descriptor.id, actual: result.inverseMatrix, expected })).toBe(true);
      expect(result.method).toBe(algorithm.descriptor.id === 'inverse.gauss-jordan' ? 'gauss-jordan' : algorithm.descriptor.id === 'inverse.adjugate' ? 'adjugate' : 'lu-decomposition');
      expect(result.verification.leftMatchesIdentity).toBe(true);
      expect(result.verification.rightMatchesIdentity).toBe(true);
    }
  });

  it('records the full augmented matrix after every Gauss-Jordan row operation', () => {
    const result = gaussJordanInverseAlgorithm.execute({ matrix: [[0, 2], [1, 3]], tolerance }).value;
    expect(result.solution.steps.some((step) => step.operationType === 'inverse-row-swap')).toBe(true);
    expect(result.solution.steps.some((step) => step.operationType === 'inverse-row-scale')).toBe(true);
    expect(result.solution.steps.some((step) => step.operationType === 'inverse-row-replacement')).toBe(true);
    for (const step of result.solution.steps.filter((item) => item.operationType?.startsWith('inverse-row-'))) {
      expect(step.before?.[0]).toHaveLength(4);
      expect(step.after?.[0]).toHaveLength(4);
    }
    expect(result.solution.steps.at(-2)?.operationType).toBe('inverse-extraction');
  });

  it('records minors, cofactors, adjugate transpose, division, and determinant for adjugate method', () => {
    const result = adjugateInverseAlgorithm.execute({ matrix: [[4, 7], [2, 6]], tolerance }).value;
    expect(result.solution.steps.some((step) => step.operationType === 'determinant-base')).toBe(true);
    expect(result.solution.steps.filter((step) => step.operationType === 'inverse-cofactor')).toHaveLength(5);
    expect(result.solution.steps.some((step) => step.notation === 'adj(A) = Cᵀ')).toBe(true);
    expect(result.solution.steps.some((step) => step.operationType === 'inverse-extraction')).toBe(true);
  });

  it('solves all identity columns using forward and backward substitution in the LU method', () => {
    const result = luInverseAlgorithm.execute({ matrix: [[0, 2], [1, 3]], tolerance }).value;
    expect(result.solution.steps.filter((step) => step.operationType === 'inverse-substitution')).toHaveLength(8);
    expect(result.solution.steps.some((step) => step.operationType === 'row-swap')).toBe(true);
    expect(result.explanation).toContain('forward substitution');
  });

  it('identifies singular and near-singular matrices without returning a fabricated inverse', () => {
    for (const algorithm of methods) {
      const singular = algorithm.execute({ matrix: [[1, 2], [2, 4]], tolerance }).value;
      expect(singular.inverseMatrix).toBeNull();
      expect(singular.warnings.length).toBeGreaterThan(0);
      const nearSingular = algorithm.execute({ matrix: [[1, 0], [0, 1e-12]], tolerance: 1e-10 }).value;
      expect(nearSingular.inverseMatrix).toBeNull();
      expect(nearSingular.warnings.some((warning) => /tolerance|near-singular/i.test(warning))).toBe(true);
    }
  });

  it('computes a very small but nonzero pivot when tolerance is explicitly zero', () => {
    for (const algorithm of methods) {
      const result = algorithm.execute({ matrix: [[1, 0], [0, 1e-12]], tolerance: 0 }).value;
      expect(result.inverseMatrix?.[1]?.[1]).toBe(1e12);
      expect(result.verification.leftMatchesIdentity).toBe(true);
    }
  });

  it('returns a warning instead of an infinite inverse when reciprocal values overflow', () => {
    for (const algorithm of methods) {
      const result = algorithm.execute({ matrix: [[1e-309]], tolerance: 0 }).value;
      expect(result.inverseMatrix).toBeNull();
      expect(result.warnings.join(' ')).toMatch(/overflow/i);
    }
  });

  it('rejects non-square matrices with a clear validation message', () => {
    for (const algorithm of methods) {
      const input = { matrix: [[1, 2, 3], [4, 5, 6]] };
      expect(algorithm.validate(input)[0]).toMatch(/square/);
      expect(() => algorithm.execute(input)).toThrow(/square/);
    }
  });

  it('independently verifies both multiplication orders and detects an incorrect inverse', () => {
    const matrix = [[4, 7], [2, 6]];
    const good = verifyInverse(matrix, [[0.6, -0.7], [-0.2, 0.4]], tolerance);
    expect(good.leftMatchesIdentity).toBe(true);
    expect(good.rightMatchesIdentity).toBe(true);
    const bad = verifyInverse(matrix, [[1, 0], [0, 1]], tolerance);
    expect(bad.leftMatchesIdentity).toBe(false);
    expect(bad.rightMatchesIdentity).toBe(false);
  });

  it('registers all three inverse algorithms separately', () => {
    expect(inverseRegistry.forOperation('inverse')).toHaveLength(3);
    for (const algorithm of methods) expect(inverseRegistry.get(algorithm.descriptor.id)).toBe(algorithm);
  });
});
