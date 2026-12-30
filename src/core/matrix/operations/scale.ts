import type { Matrix } from '../types/Matrix';
import { MatrixError } from '../errors/MatrixError';
import { assertFiniteResult, assertValidMatrix, makeSolution } from './helpers';

export function scaleMatrix(matrix: Matrix, scalar: number): Matrix {
  assertValidMatrix(matrix);
  if (!Number.isFinite(scalar)) throw new MatrixError('Scalar must be a finite number.', 'INVALID_SCALAR');
  return assertFiniteResult(matrix.map((row) => row.map((value) => value * scalar)));
}

export function scaleMatrixWithSolution(matrix: Matrix, scalar: number) {
  const result = scaleMatrix(matrix, scalar);
  const step = makeSolution('Scalar multiplication', `Multiply every matrix entry by ${scalar}.`, matrix, result).steps[0]!;
  return { value: result, solution: { steps: [{ ...step, metadata: { scalar } }] } };
}
