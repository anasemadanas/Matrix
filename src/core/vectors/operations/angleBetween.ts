import { VectorError } from '../errors/VectorError';
import type { Vector, VectorCalculation } from '../types/Vector';
import { assertSameVectorDimensions, assertTolerance } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function angleBetween(left: Vector, right: Vector, tolerance = 1e-10): VectorCalculation<{ readonly radians: number; readonly degrees: number }> {
  assertSameVectorDimensions(left, right); assertTolerance(tolerance);
  const leftMagnitude = left.reduce((norm, component) => Math.hypot(norm, component), 0); const rightMagnitude = right.reduce((norm, component) => Math.hypot(norm, component), 0);
  if (leftMagnitude <= tolerance || rightMagnitude <= tolerance) throw new VectorError('The angle involving a zero or tolerance-level vector is undefined.', 'ZERO_VECTOR');
  const cosine = left.reduce((sum, value, index) => sum + (value / leftMagnitude) * (right[index]! / rightMagnitude), 0);
  const radians = Math.acos(Math.max(-1, Math.min(1, cosine)));
  const value = { radians, degrees: radians * 180 / Math.PI };
  return { value, solution: vectorSolution('Angle between vectors', 'θ = arccos((u·v)/(‖u‖‖v‖))', `The normalized dot product is ${cosine}; θ = arccos(${cosine}) = ${radians} radians = ${value.degrees}°.`, [left, right], { kind: 'angle', value }, { cosine, leftMagnitude, rightMagnitude }) };
}
