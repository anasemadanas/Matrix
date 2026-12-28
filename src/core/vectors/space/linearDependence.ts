import { linearIndependence } from './linearIndependence';
import type { DependenceResult, VectorSpaceInput } from './types';

export function linearDependence(input: VectorSpaceInput): DependenceResult {
  const result = linearIndependence(input);
  return { kind: 'dependence', dependent: !result.independent, vectorCount: result.vectorCount, rank: result.rank, ambientDimension: result.ambientDimension, basisVectors: result.basisVectors, rref: result.rref, solution: { steps: result.solution.steps.map((step) => ({ ...step, operation: step.operation.replace('independence', 'dependence').replace('independent', 'dependent'), explanation: step.explanation.replace('independent', 'dependent') })) } };
}
