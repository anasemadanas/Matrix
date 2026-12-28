import type { Vector, VectorCalculation } from '../types/Vector';
import { assertSameVectorDimensions } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function distanceBetween(left: Vector, right: Vector): VectorCalculation<number> {
  assertSameVectorDimensions(left, right);
  const difference = left.map((component, index) => component - right[index]!);
  const value = difference.reduce((norm, component) => Math.hypot(norm, component), 0);
  return { value, solution: vectorSolution('Distance between vectors', 'd(u,v) = ‖u-v‖₂', `Difference vector: (${difference}); its Euclidean norm is ${value}.`, [left, right], { kind: 'scalar', value }) };
}
