import type { Matrix } from '../../matrix/types/Matrix';
import type { Solution } from '../../solutions/models/SolutionStep';

export type MatrixOperation = 'row-reduction' | 'determinant' | 'inverse' | 'matrix-operation' | 'analysis' | 'vector-space' | 'vector-operation' | 'eigenvalues' | 'eigenvectors' | 'decomposition';

export interface AlgorithmDescriptor {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly operation: MatrixOperation;
}

export interface AlgorithmResult<T> {
  readonly value: T;
  readonly solution: Solution;
}

export interface MatrixAlgorithm<TInput = Matrix, TOutput = Matrix> {
  readonly descriptor: AlgorithmDescriptor;
  validate(input: TInput): readonly string[];
  execute(input: TInput): AlgorithmResult<TOutput>;
}
