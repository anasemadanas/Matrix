import type { Matrix, MatrixDimensions } from '../types/Matrix';

export type MatrixValidation =
  | { readonly valid: true; readonly dimensions: MatrixDimensions }
  | { readonly valid: false; readonly message: string };

export function validateMatrix(matrix: Matrix): MatrixValidation {
  if (matrix.length === 0 || matrix[0]?.length === 0) {
    return { valid: false, message: 'A matrix must have at least one row and one column.' };
  }
  const columns = matrix[0]!.length;
  if (matrix.some((row) => row.length !== columns)) {
    return { valid: false, message: 'Every row must have the same number of columns.' };
  }
  if (matrix.some((row) => row.some((value) => !Number.isFinite(value)))) {
    return { valid: false, message: 'Matrix entries must be finite numbers.' };
  }
  return { valid: true, dimensions: { rows: matrix.length, columns } };
}
