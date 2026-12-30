import { describe, expect, it } from 'vitest';
import { cofactorExpansionAlgorithm } from '../algorithms/determinant/cofactorExpansionAlgorithm';
import { luDeterminantAlgorithm } from '../algorithms/determinant/luDeterminantAlgorithm';
import { rowReductionDeterminantAlgorithm } from '../algorithms/determinant/rowReductionDeterminantAlgorithm';
import { adjugateInverseAlgorithm } from '../algorithms/inverse/adjugateInverseAlgorithm';
import { gaussJordanInverseAlgorithm } from '../algorithms/inverse/gaussJordanInverseAlgorithm';
import { luInverseAlgorithm } from '../algorithms/inverse/luInverseAlgorithm';
import { multiplyMatrices } from '../matrix/operations/multiply';
import { transposeMatrix } from '../matrix/operations/transpose';
import { calculateEigenAnalysis } from '../eigen/eigenAnalysis';
import { choleskyAlgorithm } from '../decompositions/cholesky';
import { svdAlgorithm } from '../decompositions/svd';
import { solveExactSystem, exactDeterminant, exactInverse, exactMultiply, type ExactMatrix } from '../exact/linearAlgebra';
import { formatRational, parseRational, rational } from '../exact/rational';
import { evaluateSymbolic, formatSymbolic, parseSymbolicExpression } from '../symbolic/expressions';
import { parseSymbolicMatrix, symbolicDeterminant } from '../symbolic/matrix';
import { solveNumericSystem } from '../systems/numericSolver';
import { vectorOperationRegistry } from '../vectors/operations/algorithms';

const maxResidual = (actual: readonly (readonly number[])[], expected: readonly (readonly number[])[]) => {
  const residuals = actual.flatMap((row, i) => row.map((value, j) => Math.abs(value - expected[i]![j]!)));
  return Math.max(0, ...residuals);
};
const identity = (size: number) => Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => Number(row === column)));

describe('independent numerical and symbolic reference fixtures', () => {
  it('matches independent determinant, inverse, and Ax=b fixtures across registered methods', () => {
    const a = [[4, 2, 1], [0, 3, -1], [2, 0, 5]];
    const inverse = [[0.3, -0.2, -0.1], [-0.04, 0.36, 0.08], [-0.12, 0.08, 0.24]];
    for (const algorithm of [cofactorExpansionAlgorithm, rowReductionDeterminantAlgorithm, luDeterminantAlgorithm]) {
      expect(algorithm.execute({ matrix: a }).value.value).toBeCloseTo(50, 9);
    }
    for (const algorithm of [gaussJordanInverseAlgorithm, adjugateInverseAlgorithm, luInverseAlgorithm]) {
      const result = algorithm.execute({ matrix: a }).value;
      expect(result.inverseMatrix).not.toBeNull();
      expect(maxResidual(result.inverseMatrix!, inverse)).toBeLessThan(1e-9);
      expect(maxResidual(multiplyMatrices(a, result.inverseMatrix!), identity(3))).toBeLessThan(1e-9);
      expect(maxResidual(multiplyMatrices(result.inverseMatrix!, a), identity(3))).toBeLessThan(1e-9);
    }
    const solved = solveNumericSystem(a, [7, 2, 8], 'gaussian');
    expect(solved.classification).toBe('unique');
    solved.particular?.forEach((value, index) => expect(value).toBeCloseTo([0.9, 1.08, 1.24][index]!, 12));
    expect(solved.verification).toBe('passed');
  });

  it('matches NumPy rectangular SVD and Cholesky fixtures with reconstruction and orthogonality checks', () => {
    const a = [[1, 2], [3, 4], [5, 6]];
    const svd = svdAlgorithm.execute({ matrix: a }).value;
    expect(svd.success).toBe(true);
    expect(svd.singularValues[0]).toBeCloseTo(9.525518091565107, 8);
    expect(svd.singularValues[1]).toBeCloseTo(0.5143005806586443, 8);
    expect(maxResidual(multiplyMatrices(multiplyMatrices(svd.u, svd.sigma), transposeMatrix(svd.v)), a)).toBeLessThan(1e-9);
    expect(maxResidual(multiplyMatrices(transposeMatrix(svd.u), svd.u), identity(2))).toBeLessThan(1e-9);
    expect(maxResidual(multiplyMatrices(transposeMatrix(svd.v), svd.v), identity(2))).toBeLessThan(1e-9);

    const cholesky = choleskyAlgorithm.execute({ matrix: [[4, 2], [2, 3]] }).value;
    expect(cholesky.success).toBe(true);
    expect(maxResidual(cholesky.lower, [[2, 0], [1, Math.SQRT2]])).toBeLessThan(1e-9);
  });

  it('checks eigenvalue multiplicity, defective and complex cases against characteristic identities', () => {
    const repeated = calculateEigenAnalysis({ matrix: [[2, 0], [0, 2]] }, 'characteristic-polynomial');
    expect(repeated.eigenpairs).toHaveLength(1);
    expect(repeated.eigenpairs[0]).toMatchObject({ value: { real: 2, imaginary: 0 }, algebraicMultiplicity: 2, geometricMultiplicity: 2 });

    const defective = calculateEigenAnalysis({ matrix: [[1, 1], [0, 1]] }, 'characteristic-polynomial');
    expect(defective.diagonalizationStatus).toBe('not-diagonalizable');
    expect(defective.eigenpairs[0]).toMatchObject({ algebraicMultiplicity: 2, geometricMultiplicity: 1 });

    const complex = calculateEigenAnalysis({ matrix: [[0, -1], [1, 0]] }, 'characteristic-polynomial');
    expect(complex.eigenpairs).toHaveLength(2);
    expect(complex.eigenpairs.map((pair) => pair.value.imaginary).sort((x, y) => x - y)).toEqual([-1, 1]);
    complex.characteristicPolynomial.forEach((value, index) => expect(value).toBeCloseTo([1, 0, 1][index]!, 12));
  });

  it('preserves exact rational system results and exact matrix identities', () => {
    const a: ExactMatrix = [[rational(1n), rational(1n)], [rational(2n), rational(-1n)]];
    expect(formatRational(exactDeterminant(a))).toBe('-3');
    const inverse = exactInverse(a);
    expect(inverse.map((row) => row.map(formatRational))).toEqual([['1/3', '1/3'], ['2/3', '-1/3']]);
    expect(exactMultiply(a, inverse).map((row) => row.map(formatRational))).toEqual([['1', '0'], ['0', '1']]);
    const solved = solveExactSystem(a, [rational(3n), rational(0n)]);
    expect(solved.classification).toBe('unique');
    expect(solved.particular?.map(formatRational)).toEqual(['1', '2']);
    expect(parseRational('-1.25e2').toJSON()).toBe('-125/1');
  });

  it('checks vector projection and symbolic domain preservation against direct definitions', () => {
    const projection = vectorOperationRegistry.get('vector.projection')!.execute({ vectors: [[3, 4], [1, 0]] }).value;
    expect(projection).toMatchObject({ kind: 'vector', value: [3, 0] });
    const orthogonal = vectorOperationRegistry.get('vector.orthogonal-component')!.execute({ vectors: [[3, 4], [1, 0]] }).value;
    expect(orthogonal).toMatchObject({ kind: 'vector', value: [0, 4] });

    const expression = parseSymbolicExpression('(x^2 - 1)/(x - 1)');
    expect(formatSymbolic(expression)).toBe('x + 1');
    expect(formatRational(evaluateSymbolic(expression, { x: rational(2n) }))).toBe('3');
    expect(() => evaluateSymbolic(expression, { x: rational(1n) })).toThrow(/restriction/);
    expect(formatSymbolic(symbolicDeterminant(parseSymbolicMatrix('x 1\n1 x')).value)).toBe('x^2 − 1');
  });
});
