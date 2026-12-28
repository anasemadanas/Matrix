import { VectorError } from '../errors/VectorError';
import type { Vector, VectorCalculation } from '../types/Vector';
import { assertTolerance, assertVector } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function unitVector(vector: Vector, tolerance = 1e-10): VectorCalculation<Vector> {
  assertVector(vector); assertTolerance(tolerance);
  const magnitude = vector.reduce((norm, component) => Math.hypot(norm, component), 0);
  if (magnitude <= tolerance) throw new VectorError('A zero or tolerance-level vector cannot be normalized.', 'ZERO_VECTOR');
  const value = vector.map((component) => component / magnitude);
  return { value, solution: vectorSolution('Unit vector', 'v̂ = v / ‖v‖', `Divide (${vector}) by ‖v‖ = ${magnitude} to get (${value}).`, [vector], { kind: 'vector', value }, { magnitude }) };
}
