export type MatrixErrorCode = 'INVALID_MATRIX' | 'INVALID_DIMENSIONS' | 'DIMENSION_MISMATCH' | 'NOT_SQUARE' | 'INVALID_SCALAR' | 'INVALID_TOLERANCE' | 'INVALID_DETERMINANT_EXPANSION';

export class MatrixError extends Error {
  readonly code: MatrixErrorCode;

  constructor(message: string, code: MatrixErrorCode) {
    super(message);
    this.name = 'MatrixError';
    this.code = code;
  }
}
