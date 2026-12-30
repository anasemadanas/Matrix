export type VectorErrorCode = 'INVALID_VECTOR' | 'DIMENSION_MISMATCH' | 'INVALID_SCALAR' | 'ZERO_VECTOR' | 'INVALID_TOLERANCE' | 'CROSS_PRODUCT_DIMENSION' | 'DEPENDENT_BASIS' | 'VECTOR_NOT_IN_SPAN' | 'INVALID_VECTOR_SET' | 'NUMERIC_OVERFLOW';

export class VectorError extends Error {
  readonly code: VectorErrorCode;

  constructor(message: string, code: VectorErrorCode) {
    super(message);
    this.name = 'VectorError';
    this.code = code;
  }
}
