import type { Vector, VectorCalculation } from '../types/Vector';
import { assertSameVectorDimensions } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function addVectors(left: Vector, right: Vector): VectorCalculation<Vector> {
  assertSameVectorDimensions(left, right);
  const value = left.map((component, index) => component + right[index]!);
  return { value, solution: vectorSolution('Vector addition', 'u + v = (u₁ + v₁, …, uₙ + vₙ)', `Substitute ${left} + ${right} component by component to get (${value}).`, [left, right], { kind: 'vector', value }) };
}
