import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import { AlgorithmRegistry } from '../registry/AlgorithmRegistry';
import { adjugateInverseAlgorithm } from './adjugateInverseAlgorithm';
import { gaussJordanInverseAlgorithm } from './gaussJordanInverseAlgorithm';
import { luInverseAlgorithm } from './luInverseAlgorithm';
import type { InverseInput, InverseResult } from './types';

export type InverseAlgorithm = MatrixAlgorithm<InverseInput, InverseResult>;

export const inverseRegistry = new AlgorithmRegistry<InverseAlgorithm>();
inverseRegistry.register(gaussJordanInverseAlgorithm);
inverseRegistry.register(adjugateInverseAlgorithm);
inverseRegistry.register(luInverseAlgorithm);
