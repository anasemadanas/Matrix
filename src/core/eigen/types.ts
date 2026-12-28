import type { Matrix } from '../matrix/types/Matrix';
import type { Solution } from '../solutions/models/SolutionStep';

export interface Complex { readonly real: number; readonly imaginary: number; }
export type ComplexVector = readonly Complex[];
export type EigenvalueMethod = 'characteristic-polynomial' | 'qr-iteration';
export type DiagonalizationStatus = 'diagonalizable' | 'not-diagonalizable' | 'unsupported-complex';

export interface Eigenpair {
  readonly value: Complex;
  readonly algebraicMultiplicity: number;
  readonly geometricMultiplicity: number;
  readonly eigenvectors: readonly ComplexVector[];
}

export interface EigenInput { readonly matrix: Matrix; readonly tolerance?: number; readonly maxIterations?: number; readonly eigenvalue?: Complex; }

export interface EigenResult {
  readonly kind: 'eigenvalues';
  readonly method: EigenvalueMethod;
  readonly approximation: true;
  readonly characteristicPolynomial: readonly number[];
  readonly eigenpairs: readonly Eigenpair[];
  readonly eigenvalueSum: Complex;
  readonly eigenvalueProduct: Complex;
  readonly iterations: number;
  readonly converged: boolean;
  readonly diagonalizationStatus: DiagonalizationStatus;
  readonly diagonalizationExplanation: string;
  readonly matrixP?: Matrix;
  readonly diagonalD?: Matrix;
  readonly inverseP?: Matrix;
  readonly diagonalizationVerified?: boolean;
  readonly warnings: readonly string[];
  readonly solution: Solution;
}

export type CharacteristicPolynomialResult = { readonly kind: 'characteristic-polynomial'; readonly coefficients: readonly number[]; readonly degree: number; readonly solution: Solution };

export interface EigenvectorResult { readonly kind: 'eigenvectors'; readonly eigenvalue: Complex; readonly eigenvectors: readonly ComplexVector[]; readonly geometricMultiplicity: number; readonly verified: readonly boolean[]; readonly solution: Solution; }

export type EigenOperationResult = CharacteristicPolynomialResult | EigenResult | EigenvectorResult;
