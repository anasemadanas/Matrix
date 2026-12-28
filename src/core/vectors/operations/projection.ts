import { VectorError } from '../errors/VectorError';
import type { Vector, VectorCalculation } from '../types/Vector';
import { assertSameVectorDimensions, assertTolerance } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function projectVector(vector: Vector, onto: Vector, tolerance = 1e-10): VectorCalculation<Vector> {
  assertSameVectorDimensions(vector, onto); assertTolerance(tolerance);
  const axisMagnitude = onto.reduce((norm, component) => Math.hypot(norm, component), 0);
  if (axisMagnitude <= tolerance) throw new VectorError('Cannot project onto a zero or tolerance-level vector.', 'ZERO_VECTOR');
  const unitAxis = onto.map((component) => component / axisMagnitude);
  const projectedLength = vector.reduce((sum, component, index) => sum + component * unitAxis[index]!, 0);
  const scalar = projectedLength / axisMagnitude;
  const value = unitAxis.map((component) => projectedLength * component);
  return { value, solution: vectorSolution('Vector projection', 'projᵤ(v) = ((v·u)/(u·u))u', `The component of v along the unit direction u/‖u‖ has length ${projectedLength}; the projection coefficient is ${scalar}, giving (${value}).`, [vector, onto], { kind: 'vector', value }, { projectedLength, axisMagnitude, scalar }) };
}
