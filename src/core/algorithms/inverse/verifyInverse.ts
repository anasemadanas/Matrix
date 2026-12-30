import { createIdentity } from '../../matrix/models/createMatrix';
import { matricesEqual } from '../../matrix/operations/equals';
import { multiplyMatrices } from '../../matrix/operations/multiply';
import type { Matrix } from '../../matrix/types/Matrix';
import type { InverseVerification } from './types';

export function verifyInverse(matrix: Matrix, inverse: Matrix, tolerance = 1e-10): InverseVerification {
  try {
    const identity = createIdentity(matrix.length);
    const leftProduct = multiplyMatrices(matrix, inverse);
    const rightProduct = multiplyMatrices(inverse, matrix);
    return { leftMatchesIdentity: matricesEqual(leftProduct, identity, tolerance), rightMatchesIdentity: matricesEqual(rightProduct, identity, tolerance), leftProduct, rightProduct };
  } catch {
    return { leftMatchesIdentity: false, rightMatchesIdentity: false };
  }
}
