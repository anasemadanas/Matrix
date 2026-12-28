import type { SolutionStep } from '../../solutions/models/SolutionStep';
import { analyzeVectorSet, assertVectorSpaceInput } from './shared';
import type { SpanResult, VectorSpaceInput } from './types';

export function span(input: VectorSpaceInput): SpanResult {
  assertVectorSpaceInput(input);
  const analysis = analyzeVectorSet(input.vectors, input.tolerance);
  const step: SolutionStep = { number: analysis.solution.steps.length + 1, operationType: 'vector-space-analysis', operation: 'Describe the span', explanation: `The supplied vectors span a subspace of dimension ${analysis.rank}; the pivot columns provide a basis for that span.`, before: analysis.matrix, after: analysis.rref, notation: `span{v₁, …, vₙ} has dimension ${analysis.rank}`, metadata: { rank: analysis.rank } };
  return { kind: 'span', spanningVectors: input.vectors.map((vector) => [...vector]), rank: analysis.rank, ambientDimension: input.vectors[0]!.length, basisVectors: analysis.basisVectors, rref: analysis.rref, solution: { steps: [...analysis.solution.steps, step] } };
}
