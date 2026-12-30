import { describe, expect, it } from 'vitest';
import { characteristicPolynomial } from './characteristicPolynomial';
import { calculateEigenAnalysis } from './eigenAnalysis';
import { calculateEigenvectors } from './eigenvectors';
import { characteristicPolynomialAlgorithm, diagonalizationAlgorithm, diagonalizationRegistry, eigenvalueRegistry, eigenvectorAlgorithm, eigenvectorRegistry, qrEigenvalueAlgorithm, smallMatrixEigenvalueAlgorithm } from './algorithms';
import { verifyEigenvector } from './eigenvectors';

function realValues(result: ReturnType<typeof calculateEigenAnalysis>): number[] {
  return result.eigenpairs.flatMap((pair) => Array.from({ length: pair.algebraicMultiplicity }, () => pair.value.real)).sort((left, right) => left - right);
}

describe('characteristic polynomial and eigenvalues', () => {
  it('calculates characteristic polynomial coefficients independently', () => {
    expect(characteristicPolynomial([[2, 0], [0, 3]]).coefficients).toEqual([1, -5, 6]);
    expect(characteristicPolynomial([[1, 2, 3], [0, 1, 4], [5, 6, 0]]).coefficients).toEqual([1, -2, -38, -1]);
    expect(characteristicPolynomial([[1]]).coefficients).toEqual([1, -1]);
    expect(() => characteristicPolynomial([[1, 2]])).toThrow(/square/);
  });

  it('solves 2×2 eigenvalues and builds the characteristic equation', () => {
    const result = calculateEigenAnalysis({ matrix: [[2, 0], [0, 3]] }, 'characteristic-polynomial');
    expect(realValues(result)).toEqual([2, 3]);
    expect(result.characteristicPolynomial).toEqual([1, -5, 6]);
    expect(result.eigenvalueSum.real).toBeCloseTo(5);
    expect(result.eigenvalueProduct.real).toBeCloseTo(6);
    expect(result.approximation).toBe(true);
  });

  it('rejects eigenvalues that overflow the finite numeric range', () => {
    expect(() => calculateEigenAnalysis({ matrix: [[1e308, 0], [0, 1e308]] }, 'characteristic-polynomial')).toThrow(/finite numeric range|overflow/i);
  });

  it('supports 2×2 matrices with complex eigenvalues and complex eigenvectors', () => {
    const matrix = [[0, -1], [1, 0]];
    const result = calculateEigenAnalysis({ matrix }, 'characteristic-polynomial');
    expect(result.eigenpairs).toHaveLength(2);
    expect(result.eigenpairs.map((pair) => pair.value.imaginary).sort((a, b) => a - b)).toEqual([-1, 1]);
    expect(result.eigenpairs.every((pair) => pair.eigenvectors.length === 1)).toBe(true);
    expect(result.eigenpairs.every((pair) => pair.eigenvectors.every((vector) => verifyEigenvector(matrix, pair.value, vector, 1e-8)))).toBe(true);
    expect(result.diagonalizationStatus).toBe('unsupported-complex');
  });

  it('solves 3×3 matrices and groups repeated eigenvalues by algebraic multiplicity', () => {
    const distinct = calculateEigenAnalysis({ matrix: [[1, 0, 0], [0, 2, 0], [0, 0, 3]] }, 'characteristic-polynomial');
    realValues(distinct).forEach((value, index) => expect(value).toBeCloseTo(index + 1, 10));
    const repeated = calculateEigenAnalysis({ matrix: [[2, 0, 0], [0, 2, 0], [0, 0, 2]] }, 'characteristic-polynomial');
    expect(repeated.eigenpairs).toHaveLength(1);
    expect(repeated.eigenpairs[0]?.algebraicMultiplicity).toBe(3);
    expect(repeated.eigenpairs[0]?.geometricMultiplicity).toBe(3);
  });

  it('solves a 3×3 matrix with one real and one complex-conjugate eigenvalue pair', () => {
    const result = calculateEigenAnalysis({ matrix: [[0, -1, 0], [1, 0, 0], [0, 0, 2]] }, 'characteristic-polynomial');
    expect(result.eigenpairs).toHaveLength(3);
    expect(result.eigenpairs.filter((pair) => Math.abs(pair.value.imaginary) > 0.9)).toHaveLength(2);
    expect(result.eigenpairs.find((pair) => Math.abs(pair.value.real - 2) < 1e-8)).toBeDefined();
    expect(result.eigenpairs.every((pair) => pair.eigenvectors.every((vector) => verifyEigenvector([[0, -1, 0], [1, 0, 0], [0, 0, 2]], pair.value, vector, 1e-8)))).toBe(true);
  });

  it('handles symmetric matrices and verifies their eigenvectors', () => {
    const result = calculateEigenAnalysis({ matrix: [[2, 1], [1, 2]] }, 'characteristic-polynomial');
    expect(realValues(result)).toEqual([1, 3]);
    expect(result.eigenpairs.every((pair) => pair.eigenvectors.every((vector) => verifyEigenvector([[2, 1], [1, 2]], pair.value, vector, 1e-8)))).toBe(true);
    expect(result.diagonalizationStatus).toBe('diagonalizable');
    expect(result.diagonalizationVerified).toBe(true);
  });

  it('detects a non-diagonalizable Jordan block from algebraic and geometric multiplicities', () => {
    const result = calculateEigenAnalysis({ matrix: [[1, 1], [0, 1]] }, 'characteristic-polynomial');
    expect(result.eigenpairs).toHaveLength(1);
    expect(result.eigenpairs[0]).toMatchObject({ algebraicMultiplicity: 2, geometricMultiplicity: 1 });
    expect(result.diagonalizationStatus).toBe('not-diagonalizable');
    expect(result.diagonalizationExplanation).toContain('geometric multiplicity 1');
  });

  it('calculates eigenspaces directly with RREF for real eigenvalues', () => {
    const result = calculateEigenvectors([[1, 1], [0, 1]], { real: 1, imaginary: 0 }, 1e-10);
    expect(result.geometricMultiplicity).toBe(1);
    expect(result.eigenvectors[0]?.[0]?.real).toBeCloseTo(1);
    expect(result.verified).toEqual([true]);
  });

  it('uses shifted QR iteration for larger matrices and reports convergence', () => {
    const matrix = [[2, 1, 0, 0], [1, 2, 1, 0], [0, 1, 2, 1], [0, 0, 1, 2]];
    const result = calculateEigenAnalysis({ matrix, tolerance: 1e-10, maxIterations: 2000 }, 'qr-iteration');
    const expected = [0.38196601125, 1.38196601125, 2.61803398875, 3.61803398875];
    expect(result.converged).toBe(true);
    expect(result.iterations).toBeGreaterThan(0);
    expect(realValues(result)).toHaveLength(4);
    realValues(result).forEach((value, index) => expect(value).toBeCloseTo(expected[index]!, 7));
  });

  it('extracts complex conjugate pairs from a larger QR Schur block', () => {
    const result = calculateEigenAnalysis({ matrix: [[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 2, 0], [0, 0, 0, 3]] }, 'qr-iteration');
    expect(result.eigenpairs.some((pair) => Math.abs(pair.value.imaginary) > 0.9)).toBe(true);
    expect(result.eigenpairs.some((pair) => Math.abs(pair.value.real - 2) < 1e-8)).toBe(true);
    expect(result.eigenpairs.some((pair) => Math.abs(pair.value.real - 3) < 1e-8)).toBe(true);
  });

  it('reports a clear warning when QR reaches its configured iteration limit', () => {
    const result = calculateEigenAnalysis({ matrix: [[1, 2, 3, 4], [5, 6, 7, 8], [2, 6, 4, 8], [3, 1, 1, 2]], tolerance: 1e-14, maxIterations: 1 }, 'qr-iteration');
    expect(result.iterations).toBeLessThanOrEqual(1);
    expect(result.converged).toBe(false);
    expect(result.warnings.some((warning) => warning.includes('did not fully converge'))).toBe(true);
  });

  it('registers characteristic polynomial, small-matrix, QR, and eigenvector algorithms', () => {
    expect(eigenvalueRegistry.forOperation('eigenvalues')).toHaveLength(3);
    expect(eigenvectorRegistry.forOperation('eigenvectors')).toHaveLength(1);
    expect(diagonalizationRegistry.forOperation('analysis')).toHaveLength(1);
    expect(characteristicPolynomialAlgorithm.execute({ matrix: [[1, 0], [0, 2]] }).value).toMatchObject({ kind: 'characteristic-polynomial', coefficients: [1, -3, 2] });
    expect(smallMatrixEigenvalueAlgorithm.execute({ matrix: [[1, 0], [0, 2]] }).value).toMatchObject({ kind: 'eigenvalues' });
    expect(qrEigenvalueAlgorithm.execute({ matrix: [[1, 0], [0, 2]] }).value).toMatchObject({ kind: 'eigenvalues', method: 'qr-iteration' });
    expect(eigenvectorAlgorithm.execute({ matrix: [[1, 0], [0, 2]], eigenvalue: { real: 1, imaginary: 0 } }).value).toMatchObject({ kind: 'eigenvectors', geometricMultiplicity: 1 });
    expect(diagonalizationAlgorithm.execute({ matrix: [[1, 0], [0, 2]] }).value).toMatchObject({ kind: 'eigenvalues', diagonalizationStatus: 'diagonalizable' });
  });

  it('validates unsupported characteristic root dimensions and bad inputs', () => {
    expect(smallMatrixEigenvalueAlgorithm.validate({ matrix: [[1, 0, 0, 0], [0, 2, 0, 0], [0, 0, 3, 0], [0, 0, 0, 4]] })[0]).toMatch(/QR/);
    expect(() => calculateEigenAnalysis({ matrix: [[1, 0, 0, 0], [0, 2, 0, 0], [0, 0, 3, 0], [0, 0, 0, 4]] }, 'characteristic-polynomial')).toThrow(/3×3/);
    expect(eigenvectorAlgorithm.validate({ matrix: [[1]], eigenvalue: { real: 1, imaginary: 0 } })).toEqual([]);
  });
});
