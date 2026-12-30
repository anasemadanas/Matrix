import type { Matrix } from '../types/Matrix';
import { assertFiniteResult, assertSameDimensions, makeSolution } from './helpers';

export function subtractMatrices(left: Matrix, right: Matrix): Matrix {
  assertSameDimensions(left, right);
  return assertFiniteResult(left.map((row, i) => row.map((value, j) => value - right[i]![j]!)));
}

export function subtractMatricesWithSolution(left: Matrix, right: Matrix) {
  const result = subtractMatrices(left, right);
  return { value: result, solution: makeSolution('Matrix subtraction', 'Subtract corresponding entries of the second matrix from the first.', left, result, [left, right]) };
}
