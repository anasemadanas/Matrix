import { MatrixError } from '../errors/MatrixError';
import type { Matrix } from '../types/Matrix';
import { validateMatrix } from '../validators/validateMatrix';
import type { Solution } from '../../solutions/models/SolutionStep';

export function assertValidMatrix(matrix: Matrix): void {
  const validation = validateMatrix(matrix);
  if (!validation.valid) throw new MatrixError(validation.message, 'INVALID_MATRIX');
}

export function assertSameDimensions(left: Matrix, right: Matrix): void {
  assertValidMatrix(left); assertValidMatrix(right);
  if (left.length !== right.length || left[0]!.length !== right[0]!.length) {
    throw new MatrixError('Matrices must have the same dimensions.', 'DIMENSION_MISMATCH');
  }
}

export function assertSquare(matrix: Matrix): void {
  assertValidMatrix(matrix);
  if (matrix.length !== matrix[0]!.length) throw new MatrixError('This operation requires a square matrix.', 'NOT_SQUARE');
}

export function assertFiniteResult(matrix: Matrix): Matrix {
  if (matrix.some((row) => row.some((value) => !Number.isFinite(value)))) throw new MatrixError('The operation produced a non-finite value; rescale the inputs or use a numerically better conditioned calculation.', 'NUMERIC_OVERFLOW');
  return matrix;
}

export function makeSolution(operation: string, explanation: string, before: Matrix, after: Matrix, inputs: readonly Matrix[] = [before]): Solution {
  return { steps: [{ number: 1, operation, explanation, before: before.map((row) => [...row]), after: after.map((row) => [...row]), inputs: inputs.map((matrix) => matrix.map((row) => [...row])), notation: operation }] };
}
