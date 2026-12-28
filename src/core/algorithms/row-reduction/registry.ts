import { AlgorithmRegistry } from '../registry/AlgorithmRegistry';
import { gaussianEliminationAlgorithm } from './gaussianEliminationAlgorithm';
import { gaussJordanAlgorithm } from './gaussJordanAlgorithm';
import { refAlgorithm } from './refAlgorithm';
import { rrefAlgorithm } from './rrefAlgorithm';
import type { RowReductionAlgorithm } from './algorithmHelpers';

export const rowReductionRegistry = new AlgorithmRegistry<RowReductionAlgorithm>();
rowReductionRegistry.register(refAlgorithm);
rowReductionRegistry.register(rrefAlgorithm);
rowReductionRegistry.register(gaussianEliminationAlgorithm);
rowReductionRegistry.register(gaussJordanAlgorithm);
