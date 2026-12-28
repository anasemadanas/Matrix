import type { Vector, VectorCalculation } from '../types/Vector';
import { assertSameVectorDimensions } from '../validators/validateVector';
import { vectorSolution } from '../utilities/vectorSolution';

export function dotProduct(left: Vector, right: Vector): VectorCalculation<number> {
  assertSameVectorDimensions(left, right);
  const products = left.map((component, index) => component * right[index]!);
  const value = products.reduce((sum, product) => sum + product, 0);
  return { value, solution: vectorSolution('Dot product', 'u·v = Σᵢ uᵢvᵢ', `Component products are (${products}); their sum is ${value}.`, [left, right], { kind: 'scalar', value }) };
}
