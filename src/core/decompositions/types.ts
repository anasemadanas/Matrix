import type { Matrix } from '../matrix/types/Matrix';
import type { Solution } from '../solutions/models/SolutionStep';

export interface DecompositionInput { readonly matrix: Matrix; readonly tolerance?: number; readonly maxIterations?: number; readonly onProgress?: (progress: { readonly stage: string; readonly completed: number; readonly total: number }) => void; }

interface DecompositionBase { readonly original: Matrix; readonly intermediateMatrices: readonly Matrix[]; readonly solution: Solution; readonly warnings: readonly string[]; readonly explanation: string; readonly verified: boolean; readonly maxResidual: number; }

export interface LUDecompositionResult extends DecompositionBase { readonly kind: 'lu'; readonly pivoting: 'none' | 'partial'; readonly success: boolean; readonly lower: Matrix; readonly upper: Matrix; readonly permutation: Matrix; readonly rowSwaps: number; }
export interface QRDecompositionResult extends DecompositionBase { readonly kind: 'qr'; readonly method: 'modified-gram-schmidt' | 'householder'; readonly success: boolean; readonly q: Matrix; readonly r: Matrix; readonly rank: number; }
export interface CholeskyResult extends DecompositionBase { readonly kind: 'cholesky'; readonly success: boolean; readonly lower: Matrix; }
export interface SVDResult extends DecompositionBase { readonly kind: 'svd'; readonly success: boolean; readonly u: Matrix; readonly sigma: Matrix; readonly v: Matrix; readonly singularValues: readonly number[]; readonly rank: number; readonly converged: boolean; readonly sweeps: number; }

export type DecompositionResult = LUDecompositionResult | QRDecompositionResult | CholeskyResult | SVDResult;
