import type { Matrix } from '../../matrix/types/Matrix';

export interface SolutionStep {
  readonly number: number;
  readonly operationType?: 'row-swap' | 'row-scale' | 'row-replacement' | 'cofactor-expansion' | 'determinant-base' | 'determinant-product' | 'lu-factorization' | 'inverse-row-swap' | 'inverse-row-scale' | 'inverse-row-replacement' | 'inverse-cofactor' | 'inverse-substitution' | 'inverse-extraction' | 'inverse-verification' | 'pivot-selection' | 'singularity-check' | 'vector-operation' | 'vector-space-analysis' | 'qr-iteration' | 'characteristic-polynomial' | 'eigenvector-solve' | 'eigenvalue-verification' | 'diagonalization' | 'decomposition' | 'matrix-analysis' | 'svd-rotation' | 'svd-sweep' | 'svd-truncation';
  readonly operation: string;
  readonly explanation: string;
  readonly before?: Matrix;
  readonly after?: Matrix;
  readonly inputs?: readonly Matrix[];
  readonly notation?: string;
  readonly metadata?: Readonly<Record<string, string | number | boolean>>;
}

export interface Solution {
  readonly steps: readonly SolutionStep[];
}
