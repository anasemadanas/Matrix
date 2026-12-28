import { VectorError } from '../errors/VectorError';
import { rrefAlgorithm } from '../../algorithms/row-reduction/rrefAlgorithm';
import type { SolutionStep } from '../../solutions/models/SolutionStep';
import { analyzeVectorSet, assertVectorSpaceInput, vectorSetToMatrix } from './shared';
import type { CoordinatesResult, VectorSpaceInput } from './types';

export function coordinatesRelativeToBasis(input: VectorSpaceInput): CoordinatesResult {
  assertVectorSpaceInput(input, true);
  const tolerance = input.tolerance ?? 1e-10;
  const analysis = analyzeVectorSet(input.vectors, tolerance);
  if (!analysis.independent) throw new VectorError('The supplied coordinate vectors must be linearly independent to form a basis.', 'DEPENDENT_BASIS');
  const target = input.target!;
  const basisMatrix = vectorSetToMatrix(input.vectors);
  const augmented = basisMatrix.map((row, index) => [...row, target[index]!]);
  const reduction = rrefAlgorithm.execute({ matrix: augmented, tolerance }).value;
  const basisCount = input.vectors.length;
  const inconsistent = reduction.matrix.some((row) => row.slice(0, basisCount).every((value) => Math.abs(value) <= tolerance) && Math.abs(row[basisCount]!) > tolerance);
  if (inconsistent) throw new VectorError('The target vector is not in the span of the supplied basis.', 'VECTOR_NOT_IN_SPAN');
  const coordinates = Array.from({ length: basisCount }, () => 0);
  for (let row = 0; row < reduction.pivotColumns.length; row += 1) {
    const pivotColumn = reduction.pivotColumns[row]!;
    if (pivotColumn < basisCount) coordinates[pivotColumn] = reduction.matrix[row]![basisCount]!;
  }
  const constructionStep: SolutionStep = { number: analysis.solution.steps.length + 1, operationType: 'vector-space-analysis', operation: 'Construct the coordinate system', explanation: 'Place basis vectors as columns and append the target as the right-hand side.', before: basisMatrix, after: augmented, notation: '[b₁ … bₖ | v]', metadata: { basisSize: basisCount, ambientDimension: target.length } };
  const reductionSteps = reduction.solution.steps.map((step, index) => ({ ...step, number: constructionStep.number + index + 1, explanation: `Solve for coordinates: ${step.explanation}` }));
  const finalStep: SolutionStep = { number: constructionStep.number + reductionSteps.length + 1, operationType: 'vector-space-analysis', operation: 'Read basis coordinates', explanation: `The reduced augmented system gives coordinates (${coordinates}) relative to the supplied basis.`, before: augmented, after: reduction.matrix, notation: `[v]ᴮ = (${coordinates})`, metadata: { coordinateCount: coordinates.length } };
  return { kind: 'coordinates', target: [...target], coordinates, rank: analysis.rank, ambientDimension: target.length, basisVectors: input.vectors.map((vector) => [...vector]), rref: reduction.matrix, solution: { steps: [...analysis.solution.steps, constructionStep, ...reductionSteps, finalStep] } };
}
