import type { Matrix } from '../types/Matrix';
import { assertFiniteResult, assertSameDimensions, makeSolution } from './helpers';

export function addMatrices(left: Matrix, right: Matrix): Matrix {
  assertSameDimensions(left, right);
  return assertFiniteResult(left.map((row, i) => row.map((value, j) => value + right[i]![j]!)));
}

export function addMatricesWithSolution(left: Matrix, right: Matrix) {
  const result = addMatrices(left, right);
  return { value: result, solution: makeSolution('Matrix addition', 'Add corresponding entries of the two matrices.', left, result, [left, right]) };
}
