import type { SolutionStep } from '../../solutions/models/SolutionStep';
import { analyzeVectorSet, assertVectorSpaceInput } from './shared';
import type { IndependenceResult, VectorSpaceInput } from './types';

export function linearIndependence(input: VectorSpaceInput): IndependenceResult {
  assertVectorSpaceInput(input);
  const analysis = analyzeVectorSet(input.vectors, input.tolerance);
  const last: SolutionStep = { number: analysis.solution.steps.length + 1, operationType: 'vector-space-analysis', operation: analysis.independent ? 'Confirm linear independence' : 'Confirm linear dependence', explanation: `RREF rank is ${analysis.rank} for ${input.vectors.length} vectors; the set is ${analysis.independent ? 'linearly independent' : 'linearly dependent'}.`, before: analysis.matrix, after: analysis.rref, notation: `rank([v₁ … vₙ]) = ${analysis.rank}${analysis.independent ? ` = ${input.vectors.length}` : ` < ${input.vectors.length}`}`, metadata: { rank: analysis.rank, vectorCount: input.vectors.length } };
  return { kind: 'independence', independent: analysis.independent, vectorCount: input.vectors.length, rank: analysis.rank, ambientDimension: input.vectors[0]!.length, basisVectors: analysis.basisVectors, rref: analysis.rref, solution: { steps: [...analysis.solution.steps, last] } };
}
