import type { Matrix } from '../../matrix/types/Matrix';
import type { Solution } from '../../solutions/models/SolutionStep';

export interface RowReductionInput {
  readonly matrix: Matrix;
  readonly tolerance?: number;
}

export interface RowReductionResult {
  readonly matrix: Matrix;
  readonly rank: number;
  readonly pivotColumns: readonly number[];
  readonly solution: Solution;
}
