import { MatrixError } from '../../matrix/errors/MatrixError';
import { validateMatrix } from '../../matrix/validators/validateMatrix';
import type { Matrix } from '../../matrix/types/Matrix';
import type { SolutionStep } from '../../solutions/models/SolutionStep';
import type { InverseInput, InverseMethod, InverseResult } from './types';

export function validateInverseInput(input: InverseInput): readonly string[] {
  const validation = validateMatrix(input.matrix);
  if (!validation.valid) return [validation.message];
  const errors: string[] = [];
  if (validation.dimensions.rows !== validation.dimensions.columns) errors.push('An inverse is defined only for square matrices.');
  if (input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0)) errors.push('Tolerance must be a finite non-negative number.');
  return errors;
}

export function assertInverseInput(input: InverseInput): number {
  const errors = validateInverseInput(input);
  if (errors.length > 0) {
    const code = input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0) ? 'INVALID_TOLERANCE' : input.matrix.length > 0 && input.matrix.length !== input.matrix[0]?.length ? 'NOT_SQUARE' : 'INVALID_MATRIX';
    throw new MatrixError(errors.join(' '), code);
  }
  return input.tolerance ?? 1e-10;
}

export function copy(matrix: Matrix): Matrix { return matrix.map((row) => [...row]); }

export function addStep(steps: SolutionStep[], type: SolutionStep['operationType'], operation: string, explanation: string, before: Matrix, after: Matrix, notation: string, metadata?: SolutionStep['metadata']): void {
  steps.push({ number: steps.length + 1, operationType: type, operation, explanation, before: copy(before), after: copy(after), notation, ...(metadata ? { metadata } : {}) });
}

export function makeInverseResult(method: InverseMethod, original: Matrix, inverseMatrix: Matrix | null, steps: readonly SolutionStep[], intermediates: readonly Matrix[], warnings: readonly string[], explanation: string, verification: InverseResult['verification']): InverseResult {
  return { inverseMatrix: inverseMatrix ? copy(inverseMatrix) : null, method, originalMatrix: copy(original), intermediateMatrices: intermediates.map(copy), solution: { steps }, warnings, explanation, verification };
}

export function singularResult(method: InverseMethod, input: InverseInput, steps: readonly SolutionStep[], intermediates: readonly Matrix[], warnings: readonly string[], explanation: string): InverseResult {
  return makeInverseResult(method, input.matrix, null, steps, intermediates, warnings, explanation, { leftMatchesIdentity: false, rightMatchesIdentity: false });
}
