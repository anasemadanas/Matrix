import type { SolutionStep } from '../../solutions/models/SolutionStep';
import { analyzeVectorSet, assertVectorSpaceInput } from './shared';
import type { DimensionResult, VectorSpaceInput } from './types';

export function dimensionOfSpan(input: VectorSpaceInput): DimensionResult {
  assertVectorSpaceInput(input);
  const analysis = analyzeVectorSet(input.vectors, input.tolerance);
  const step: SolutionStep = { number: analysis.solution.steps.length + 1, operationType: 'vector-space-analysis', operation: 'Read dimension from rank', explanation: `The dimension of the space spanned by the supplied vectors is the rank of their column matrix, ${analysis.rank}.`, before: analysis.matrix, after: analysis.rref, notation: `dim(span(S)) = rank(A) = ${analysis.rank}`, metadata: { rank: analysis.rank } };
  return { kind: 'dimension', dimension: analysis.rank, rank: analysis.rank, ambientDimension: input.vectors[0]!.length, basisVectors: analysis.basisVectors, rref: analysis.rref, solution: { steps: [...analysis.solution.steps, step] } };
}
