import { VectorError } from '../errors/VectorError';
import type { Vector } from '../types/Vector';

export function validateVector(vector: Vector, expectedDimension?: number): readonly string[] {
  if (!Array.isArray(vector) || vector.length < 1) return ['A vector must contain at least one component.'];
  if (expectedDimension !== undefined && vector.length !== expectedDimension) return [`Expected dimension ${expectedDimension}, received ${vector.length}.`];
  if (vector.some((component) => !Number.isFinite(component))) return ['Vector components must be finite numbers.'];
  return [];
}

export function assertVector(vector: Vector, expectedDimension?: number): void {
  const errors = validateVector(vector, expectedDimension);
  if (errors.length) throw new VectorError(errors.join(' '), errors[0]?.startsWith('Expected dimension') ? 'DIMENSION_MISMATCH' : 'INVALID_VECTOR');
}

export function assertSameVectorDimensions(left: Vector, right: Vector): void {
  assertVector(left);
  assertVector(right);
  if (left.length !== right.length) throw new VectorError(`Vectors must have the same dimension; received ${left.length} and ${right.length}.`, 'DIMENSION_MISMATCH');
}

export function assertTolerance(tolerance: number): void {
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new VectorError('Tolerance must be a finite non-negative number.', 'INVALID_TOLERANCE');
}
