import type { Matrix } from '../types/Matrix';
import { assertSquare } from './helpers';
import { MatrixError } from '../errors/MatrixError';

export function matrixTrace(matrix: Matrix): number {
  assertSquare(matrix);
  const trace = matrix.reduce((sum, row, index) => sum + row[index]!, 0);
  if (!Number.isFinite(trace)) throw new MatrixError('Trace overflowed the finite JavaScript number range.', 'NUMERIC_OVERFLOW');
  return trace;
}
