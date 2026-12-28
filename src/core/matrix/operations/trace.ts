import type { Matrix } from '../types/Matrix';
import { assertSquare } from './helpers';

export function matrixTrace(matrix: Matrix): number {
  assertSquare(matrix);
  return matrix.reduce((sum, row, index) => sum + row[index]!, 0);
}
