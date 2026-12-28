import type { Vector, VectorCalculation } from '../types/Vector';
import { assertVector } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function vectorMagnitude(vector: Vector): VectorCalculation<number> {
  assertVector(vector);
  const value = vector.reduce((norm, component) => Math.hypot(norm, component), 0);
  return { value, solution: vectorSolution('Vector magnitude', '‖v‖ = √(v₁² + ⋯ + vₙ²)', `Applying the Euclidean norm formula to (${vector}) gives ${value}.`, [vector], { kind: 'scalar', value }) };
}
