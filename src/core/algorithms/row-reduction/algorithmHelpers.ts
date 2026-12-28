import { validateMatrix } from '../../matrix/validators/validateMatrix';
import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import type { RowReductionInput, RowReductionResult } from './types';

export type RowReductionAlgorithm = MatrixAlgorithm<RowReductionInput, RowReductionResult>;

export function validateReductionInput(input: RowReductionInput): readonly string[] {
  const validation = validateMatrix(input.matrix);
  const errors: string[] = validation.valid ? [] : [validation.message];
  const tolerance = input.tolerance;
  if (tolerance !== undefined && (!Number.isFinite(tolerance) || tolerance < 0)) errors.push('Tolerance must be a finite non-negative number.');
  return errors;
}
