import type { SolutionStep } from '../../solutions/models/SolutionStep';
import { analyzeVectorSet, assertVectorSpaceInput } from './shared';
import type { BasisResult, VectorSpaceInput } from './types';

export function basis(input: VectorSpaceInput): BasisResult {
  assertVectorSpaceInput(input);
  const analysis = analyzeVectorSet(input.vectors, input.tolerance);
  const step: SolutionStep = { number: analysis.solution.steps.length + 1, operationType: 'vector-space-analysis', operation: 'Select a basis for the span', explanation: `Original vectors in pivot columns ${analysis.pivotColumns.map((column) => column + 1)} form a linearly independent basis for the same span.`, before: analysis.matrix, after: analysis.rref, notation: `B = {vⱼ | j is a pivot column}`, metadata: { rank: analysis.rank, basisSize: analysis.basisVectors.length } };
  return { kind: 'basis', isBasisForSpan: true, rank: analysis.rank, ambientDimension: input.vectors[0]!.length, basisVectors: analysis.basisVectors, rref: analysis.rref, solution: { steps: [...analysis.solution.steps, step] } };
}
