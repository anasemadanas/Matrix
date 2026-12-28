import { VectorError } from '../errors/VectorError';
import { rrefAlgorithm } from '../../algorithms/row-reduction/rrefAlgorithm';
import type { Matrix } from '../../matrix/types/Matrix';
import type { Vector } from '../types/Vector';
import type { VectorSetAnalysis, VectorSpaceInput } from './types';
import { assertTolerance, assertVector } from '../validators/validateVector';

export function vectorSetToMatrix(vectors: readonly Vector[]): Matrix {
  if (vectors.length === 0) throw new VectorError('Provide at least one vector.', 'INVALID_VECTOR_SET');
  vectors.forEach((vector) => assertVector(vector, vectors[0]!.length));
  return Array.from({ length: vectors[0]!.length }, (_, row) => vectors.map((vector) => vector[row]!));
}

export function analyzeVectorSet(vectors: readonly Vector[], tolerance = 1e-10): VectorSetAnalysis {
  assertTolerance(tolerance);
  const matrix = vectorSetToMatrix(vectors);
  const reduced = rrefAlgorithm.execute({ matrix, tolerance }).value;
  const basisVectors = reduced.pivotColumns.map((column) => [...vectors[column]!]);
  return { matrix, rref: reduced.matrix, rank: reduced.rank, pivotColumns: reduced.pivotColumns, independent: reduced.rank === vectors.length, basisVectors, solution: reduced.solution };
}

export function validateVectorSpaceInput(input: VectorSpaceInput, needsTarget = false): readonly string[] {
  if (!input.vectors || input.vectors.length === 0) return ['Provide at least one vector.'];
  const dimension = input.vectors[0]?.length;
  const errors = input.vectors.flatMap((vector, index) => {
    const vectorErrors = vector.map((component, componentIndex) => Number.isFinite(component) ? [] : [`Vector ${index + 1}, component ${componentIndex + 1} must be finite.`]).flat();
    if (vector.length < 1) vectorErrors.push(`Vector ${index + 1} must contain at least one component.`);
    if (vector.length !== dimension) vectorErrors.push(`Vector ${index + 1} must have dimension ${dimension}.`);
    return vectorErrors;
  });
  if (needsTarget && !input.target) errors.push('Provide a target vector.');
  if (input.target && input.target.length !== dimension) errors.push(`Target vector must have dimension ${dimension}.`);
  if (input.target?.some((component) => !Number.isFinite(component))) errors.push('Target vector components must be finite.');
  if (input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0)) errors.push('Tolerance must be a finite non-negative number.');
  return errors;
}

export function assertVectorSpaceInput(input: VectorSpaceInput, needsTarget = false): void {
  const errors = validateVectorSpaceInput(input, needsTarget);
  if (errors.length) throw new VectorError(errors.join(' '), 'INVALID_VECTOR_SET');
}
