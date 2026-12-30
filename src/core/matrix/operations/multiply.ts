import type { Matrix } from '../types/Matrix';
import { MatrixError } from '../errors/MatrixError';
import { assertFiniteResult, assertValidMatrix, makeSolution } from './helpers';

export function multiplyMatrices(left: Matrix, right: Matrix): Matrix {
  assertValidMatrix(left); assertValidMatrix(right);
  if (left[0]!.length !== right.length) throw new MatrixError('The left matrix column count must equal the right matrix row count.', 'DIMENSION_MISMATCH');
  return assertFiniteResult(left.map((row) => right[0]!.map((_, column) => row.reduce((sum, value, k) => sum + value * right[k]![column]!, 0))));
}

export function multiplyMatricesWithSolution(left: Matrix, right: Matrix) {
  const result = multiplyMatrices(left, right);
  return { value: result, solution: makeSolution('Matrix multiplication', 'Each result entry is the dot product of one row of the first matrix and one column of the second.', left, result, [left, right]) };
}
