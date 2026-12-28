import { AlgorithmRegistry } from '../algorithms/registry/AlgorithmRegistry';
import type { MatrixAlgorithm } from '../algorithms/interfaces/MatrixAlgorithm';
import { noPivotLUAlgorithm } from './lu/noPivotLU';
import { partialPivotLUAlgorithm } from './lu/partialPivotLU';
import { modifiedGramSchmidtAlgorithm } from './qr/modifiedGramSchmidt';
import { householderQRAlgorithm } from './qr/householderQR';
import { choleskyAlgorithm } from './cholesky';
import { svdAlgorithm } from './svd';
import { matrixAnalysisAlgorithms } from './analysis';
import type { DecompositionInput, DecompositionResult } from './types';
import type { MatrixAnalysisResult } from './analysis';

export type DecompositionAlgorithm = MatrixAlgorithm<DecompositionInput, DecompositionResult>;
export type MatrixAnalysisAlgorithm = MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult>;
export const decompositionRegistry = new AlgorithmRegistry<DecompositionAlgorithm>();
for (const algorithm of [noPivotLUAlgorithm, partialPivotLUAlgorithm, modifiedGramSchmidtAlgorithm, householderQRAlgorithm, choleskyAlgorithm, svdAlgorithm] as const) decompositionRegistry.register(algorithm as DecompositionAlgorithm);
export const matrixAnalysisRegistry = new AlgorithmRegistry<MatrixAnalysisAlgorithm>();
for (const algorithm of matrixAnalysisAlgorithms) matrixAnalysisRegistry.register(algorithm);
