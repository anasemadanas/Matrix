import type { Matrix } from '../types/Matrix';
import { assertValidMatrix, makeSolution } from './helpers';

export function transposeMatrix(matrix: Matrix): Matrix {
  assertValidMatrix(matrix);
  return matrix[0]!.map((_, column) => matrix.map((row) => row[column]!));
}

export function transposeMatrixWithSolution(matrix: Matrix) {
  const result = transposeMatrix(matrix);
  return { value: result, solution: makeSolution('Transpose', 'Exchange each row and column index.', matrix, result) };
}
