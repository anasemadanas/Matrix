import type { MatrixAlgorithm } from '../../algorithms/interfaces/MatrixAlgorithm';
import { AlgorithmRegistry } from '../../algorithms/registry/AlgorithmRegistry';
import { VectorError } from '../errors/VectorError';
import { basis } from './basis';
import { coordinatesRelativeToBasis } from './coordinates';
import { dimensionOfSpan } from './dimension';
import { linearDependence } from './linearDependence';
import { linearIndependence } from './linearIndependence';
import { span } from './span';
import { validateVectorSpaceInput } from './shared';
import type { VectorSpaceInput, VectorSpaceResult } from './types';

export type VectorSpaceAlgorithm = MatrixAlgorithm<VectorSpaceInput, VectorSpaceResult>;

function createAlgorithm(id: string, name: string, description: string, calculate: (input: VectorSpaceInput) => VectorSpaceResult, needsTarget = false): VectorSpaceAlgorithm {
  return {
    descriptor: { id, name, description, operation: 'vector-space' },
    validate: (input) => validateVectorSpaceInput(input, needsTarget),
    execute: (input) => {
      const errors = validateVectorSpaceInput(input, needsTarget);
      if (errors.length) throw new VectorError(errors.join(' '), 'INVALID_VECTOR_SET');
      const value = calculate(input);
      return { value, solution: value.solution };
    },
  };
}

export const linearIndependenceAlgorithm = createAlgorithm('vector-space.independence', 'Linear independence', 'Determine independence by RREF rank.', (input) => linearIndependence(input));
export const linearDependenceAlgorithm = createAlgorithm('vector-space.dependence', 'Linear dependence', 'Determine dependence by RREF rank.', (input) => linearDependence(input));
export const spanAlgorithm = createAlgorithm('vector-space.span', 'Span', 'Find the dimension and a basis for the vectors’ span.', (input) => span(input));
export const basisAlgorithm = createAlgorithm('vector-space.basis', 'Basis', 'Select independent original vectors that span the same space.', (input) => basis(input));
export const dimensionAlgorithm = createAlgorithm('vector-space.dimension', 'Dimension', 'Calculate the dimension of a span from matrix rank.', (input) => dimensionOfSpan(input));
export const coordinatesAlgorithm = createAlgorithm('vector-space.coordinates', 'Coordinates in a basis', 'Solve the coordinate system with RREF.', (input) => coordinatesRelativeToBasis(input), true);

export const vectorSpaceAlgorithms: readonly VectorSpaceAlgorithm[] = [linearIndependenceAlgorithm, linearDependenceAlgorithm, spanAlgorithm, basisAlgorithm, dimensionAlgorithm, coordinatesAlgorithm];
export const vectorSpaceRegistry = new AlgorithmRegistry<VectorSpaceAlgorithm>();
for (const algorithm of vectorSpaceAlgorithms) vectorSpaceRegistry.register(algorithm);
