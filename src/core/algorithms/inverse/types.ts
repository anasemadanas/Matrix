import type { Matrix } from '../../matrix/types/Matrix';
import type { Solution } from '../../solutions/models/SolutionStep';

export type InverseMethod = 'gauss-jordan' | 'adjugate' | 'lu-decomposition';

export interface InverseInput {
  readonly matrix: Matrix;
  readonly tolerance?: number;
}

export interface InverseVerification {
  readonly leftMatchesIdentity: boolean;
  readonly rightMatchesIdentity: boolean;
  readonly leftProduct?: Matrix;
  readonly rightProduct?: Matrix;
}

export interface InverseResult {
  readonly inverseMatrix: Matrix | null;
  readonly method: InverseMethod;
  readonly originalMatrix: Matrix;
  readonly intermediateMatrices: readonly Matrix[];
  readonly solution: Solution;
  readonly warnings: readonly string[];
  readonly explanation: string;
  readonly verification: InverseVerification;
}
