import type { Matrix } from '../types/Matrix';
import { MatrixError } from '../errors/MatrixError';
import { validateMatrix } from '../validators/validateMatrix';

export function createMatrix(rows: number, columns: number, fill = 0): Matrix {
  if (!Number.isInteger(rows) || !Number.isInteger(columns) || rows < 1 || columns < 1) {
    throw new MatrixError('Matrix dimensions must be positive integers.', 'INVALID_DIMENSIONS');
  }
  if (!Number.isFinite(fill)) throw new MatrixError('Matrix fill value must be finite.', 'INVALID_MATRIX');
  return Array.from({ length: rows }, () => Array.from({ length: columns }, () => fill));
}

export function cloneMatrix(matrix: Matrix): Matrix {
  const validation = validateMatrix(matrix);
  if (!validation.valid) throw new MatrixError(validation.message, 'INVALID_MATRIX');
  return matrix.map((row) => [...row]);
}

export function createIdentity(size: number): Matrix {
  if (!Number.isInteger(size) || size < 1) throw new MatrixError('Identity size must be a positive integer.', 'INVALID_DIMENSIONS');
  return Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => Number(row === column)));
}

export function createZero(rows: number, columns: number): Matrix { return createMatrix(rows, columns); }
