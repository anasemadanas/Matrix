import type { Matrix } from '../types/Matrix';
import { assertSameDimensions } from './helpers';

export function matricesEqual(left: Matrix, right: Matrix, tolerance = 1e-10): boolean {
  assertSameDimensions(left, right);
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new RangeError('Tolerance must be a finite non-negative number.');
  return left.every((row, i) => row.every((value, j) => Math.abs(value - right[i]![j]!) <= tolerance));
}
