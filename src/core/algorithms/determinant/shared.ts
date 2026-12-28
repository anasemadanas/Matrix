import { MatrixError } from '../../matrix/errors/MatrixError';
import { validateMatrix } from '../../matrix/validators/validateMatrix';
import type { Matrix } from '../../matrix/types/Matrix';
import type { SolutionStep } from '../../solutions/models/SolutionStep';
import type { DeterminantInput, DeterminantMethod, DeterminantResult } from './types';

export function validateDeterminantInput(input: DeterminantInput): readonly string[] {
  const validation = validateMatrix(input.matrix);
  if (!validation.valid) return [validation.message];
  const errors: string[] = [];
  if (validation.dimensions.rows !== validation.dimensions.columns) errors.push('Determinant is defined only for square matrices.');
  if (input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0)) errors.push('Tolerance must be a finite non-negative number.');
  if (input.expansion && typeof input.expansion === 'object') {
    const size = validation.dimensions.rows;
    if (!Number.isInteger(input.expansion.index) || input.expansion.index < 1 || input.expansion.index > size) errors.push(`Expansion index must be an integer from 1 to ${size}.`);
  }
  return errors;
}

export function assertDeterminantInput(input: DeterminantInput): number {
  const errors = validateDeterminantInput(input);
  if (errors.length > 0) {
    const code = input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0) ? 'INVALID_TOLERANCE' : input.expansion && typeof input.expansion === 'object' ? 'INVALID_DETERMINANT_EXPANSION' : input.matrix.length > 0 && input.matrix.length !== input.matrix[0]?.length ? 'NOT_SQUARE' : 'INVALID_MATRIX';
    throw new MatrixError(errors.join(' '), code);
  }
  return input.tolerance ?? 1e-10;
}

export function copy(matrix: Matrix): Matrix { return matrix.map((row) => [...row]); }

export function determinantStep(steps: SolutionStep[], type: SolutionStep['operationType'], operation: string, explanation: string, before: Matrix, after: Matrix, notation: string, metadata: SolutionStep['metadata']): void {
  steps.push({ number: steps.length + 1, operationType: type, operation, explanation, before: copy(before), after: copy(after), notation, metadata });
}

export function finishResult(method: DeterminantMethod, matrix: Matrix, value: number, steps: readonly SolutionStep[], intermediateMatrices: readonly Matrix[], warnings: readonly string[], explanation: string, factors?: DeterminantResult['factors']): DeterminantResult {
  const result: DeterminantResult = { value, method, originalMatrix: copy(matrix), intermediateMatrices: intermediateMatrices.map(copy), solution: { steps }, warnings, explanation };
  return factors ? { ...result, factors } : result;
}

export function withNearZeroWarning(value: number, tolerance: number, warnings: string[]): void {
  if (!Number.isFinite(value)) warnings.push('The determinant overflowed the JavaScript number range; the returned value is not finite.');
  if (value !== 0 && Math.abs(value) <= tolerance) warnings.push(`The determinant (${value}) is nonzero but within the configured tolerance (${tolerance}); interpret it with care.`);
}
