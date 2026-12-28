import { VectorError } from '../errors/VectorError';
import type { Vector, VectorCalculation } from '../types/Vector';
import { assertVector } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function crossProduct(left: Vector, right: Vector): VectorCalculation<Vector> {
  assertVector(left); assertVector(right);
  if (left.length !== 3 || right.length !== 3) throw new VectorError('Cross product is defined here only for two 3D vectors.', 'CROSS_PRODUCT_DIMENSION');
  const value = [left[1]! * right[2]! - left[2]! * right[1]!, left[2]! * right[0]! - left[0]! * right[2]!, left[0]! * right[1]! - left[1]! * right[0]!];
  return { value, solution: vectorSolution('Cross product', 'u×v = (u₂v₃-u₃v₂, u₃v₁-u₁v₃, u₁v₂-u₂v₁)', `Substituting (${left}) and (${right}) gives (${value}).`, [left, right], { kind: 'vector', value }) };
}
