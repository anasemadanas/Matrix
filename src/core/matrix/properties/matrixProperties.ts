import { matricesEqual } from '../operations/equals';
import { transposeMatrix } from '../operations/transpose';
import { multiplyMatrices } from '../operations/multiply';
import { createIdentity, createZero } from '../models/createMatrix';
import { assertValidMatrix } from '../operations/helpers';
import type { Matrix } from '../types/Matrix';

export function isSquare(matrix: Matrix): boolean {
  assertValidMatrix(matrix);
  return matrix.length === matrix[0]!.length;
}

export function isSymmetric(matrix: Matrix, tolerance = 1e-10): boolean {
  return isSquare(matrix) && matricesEqual(matrix, transposeMatrix(matrix), tolerance);
}

export function isSkewSymmetric(matrix: Matrix, tolerance = 1e-10): boolean {
  return isSquare(matrix) && matricesEqual(matrix.map((row) => row.map((value) => -value)), transposeMatrix(matrix), tolerance);
}

export function isIdentity(matrix: Matrix, tolerance = 1e-10): boolean {
  return isSquare(matrix) && matricesEqual(matrix, createIdentity(matrix.length), tolerance);
}

export function isDiagonal(matrix: Matrix, tolerance = 1e-10): boolean {
  if (!isSquare(matrix)) return false;
  return matrix.every((row, i) => row.every((value, j) => i === j || Math.abs(value) <= tolerance));
}

export function isUpperTriangular(matrix: Matrix, tolerance = 1e-10): boolean {
  if (!isSquare(matrix)) return false;
  return matrix.every((row, i) => row.every((value, j) => j >= i || Math.abs(value) <= tolerance));
}

export function isLowerTriangular(matrix: Matrix, tolerance = 1e-10): boolean {
  if (!isSquare(matrix)) return false;
  return matrix.every((row, i) => row.every((value, j) => j <= i || Math.abs(value) <= tolerance));
}

export function isZeroMatrix(matrix: Matrix, tolerance = 1e-10): boolean {
  assertValidMatrix(matrix);
  return matricesEqual(matrix, createZero(matrix.length, matrix[0]!.length), tolerance);
}

export function isOrthogonal(matrix: Matrix, tolerance = 1e-10): boolean {
  if (!isSquare(matrix)) return false;
  const gram = multiplyMatrices(transposeMatrix(matrix), matrix);
  return matricesEqual(gram, createIdentity(matrix.length), tolerance);
}
