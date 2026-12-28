import type { Vector, VectorCalculation } from '../types/Vector';
import { assertSameVectorDimensions, assertTolerance } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function areOrthogonal(left: Vector, right: Vector, tolerance = 1e-10): VectorCalculation<boolean> {
  assertSameVectorDimensions(left, right); assertTolerance(tolerance);
  const leftMagnitude = left.reduce((norm, component) => Math.hypot(norm, component), 0); const rightMagnitude = right.reduce((norm, component) => Math.hypot(norm, component), 0);
  const normalizedDot = leftMagnitude === 0 || rightMagnitude === 0 ? 0 : left.reduce((sum, component, index) => sum + (component / leftMagnitude) * (right[index]! / rightMagnitude), 0);
  const value = Math.abs(normalizedDot) <= tolerance;
  return { value, solution: vectorSolution('Vector orthogonality', 'u ⟂ v ⇔ (u·v)/(‖u‖‖v‖) ≈ 0', `The normalized dot product is ${normalizedDot}; with tolerance ${tolerance}, the vectors are ${value ? 'orthogonal' : 'not orthogonal'}.`, [left, right], { kind: 'boolean', value }, { normalizedDot, tolerance }) };
}
