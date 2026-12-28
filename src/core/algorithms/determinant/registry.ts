import { AlgorithmRegistry } from '../registry/AlgorithmRegistry';
import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import { cofactorExpansionAlgorithm } from './cofactorExpansionAlgorithm';
import { luDeterminantAlgorithm } from './luDeterminantAlgorithm';
import { rowReductionDeterminantAlgorithm } from './rowReductionDeterminantAlgorithm';
import type { DeterminantInput, DeterminantResult } from './types';

export type DeterminantAlgorithm = MatrixAlgorithm<DeterminantInput, DeterminantResult>;

export const determinantRegistry = new AlgorithmRegistry<DeterminantAlgorithm>();
determinantRegistry.register(cofactorExpansionAlgorithm);
determinantRegistry.register(rowReductionDeterminantAlgorithm);
determinantRegistry.register(luDeterminantAlgorithm);
