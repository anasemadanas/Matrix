import { VectorError } from '../errors/VectorError';
import type { Vector, VectorCalculation } from '../types/Vector';
import { assertVector } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function scaleVector(vector: Vector, scalar: number): VectorCalculation<Vector> {
  assertVector(vector);
  if (!Number.isFinite(scalar)) throw new VectorError('Scalar must be a finite number.', 'INVALID_SCALAR');
  const value = vector.map((component) => scalar * component);
  return { value, solution: vectorSolution('Scalar multiplication', 'c·v = (c·v₁, …, c·vₙ)', `Multiply every component of (${vector}) by ${scalar} to get (${value}).`, [vector], { kind: 'vector', value }, { scalar }) };
}
