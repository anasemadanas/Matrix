import type { Matrix } from '../../matrix/types/Matrix';
import type { Solution } from '../../solutions/models/SolutionStep';

export type DeterminantMethod = 'cofactor-expansion' | 'row-reduction' | 'lu-decomposition';

export type CofactorExpansion = 'first-row' | 'auto' | { readonly axis: 'row' | 'column'; readonly index: number };

export interface DeterminantInput {
  readonly matrix: Matrix;
  readonly tolerance?: number;
  readonly expansion?: CofactorExpansion;
}

export interface LUFactors {
  readonly lower: Matrix;
  readonly upper: Matrix;
  readonly permutation: Matrix;
  readonly rowSwaps: number;
}

export interface DeterminantResult {
  readonly value: number;
  readonly method: DeterminantMethod;
  readonly originalMatrix: Matrix;
  readonly intermediateMatrices: readonly Matrix[];
  readonly solution: Solution;
  readonly warnings: readonly string[];
  readonly explanation: string;
  readonly factors?: LUFactors;
}
