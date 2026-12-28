import type { Vector, VectorCalculation } from '../types/Vector';
import { assertSameVectorDimensions } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function subtractVectors(left: Vector, right: Vector): VectorCalculation<Vector> {
  assertSameVectorDimensions(left, right);
  const value = left.map((component, index) => component - right[index]!);
  return { value, solution: vectorSolution('Vector subtraction', 'u - v = (u₁ - v₁, …, uₙ - vₙ)', `Subtract corresponding components: (${left}) - (${right}) = (${value}).`, [left, right], { kind: 'vector', value }) };
}
