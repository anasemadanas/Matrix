import { describe, expect, it } from 'vitest';
import { MatrixError } from './errors/MatrixError';
import { createIdentity, createMatrix, createZero, cloneMatrix } from './models/createMatrix';
import { addMatrices, addMatricesWithSolution } from './operations/add';
import { subtractMatrices } from './operations/subtract';
import { multiplyMatrices, multiplyMatricesWithSolution } from './operations/multiply';
import { scaleMatrix, scaleMatrixWithSolution } from './operations/scale';
import { transposeMatrix } from './operations/transpose';
import { matricesEqual } from './operations/equals';
import { matrixTrace } from './operations/trace';
import { validateMatrix } from './validators/validateMatrix';
import { isDiagonal, isIdentity, isLowerTriangular, isOrthogonal, isSkewSymmetric, isSquare, isSymmetric, isUpperTriangular, isZeroMatrix } from './properties/matrixProperties';

describe('matrix creation and validation', () => {
  it('creates dynamic zero-filled, zero, and identity matrices', () => {
    expect(createMatrix(2, 3)).toEqual([[0, 0, 0], [0, 0, 0]]);
    expect(createZero(1, 2)).toEqual([[0, 0]]);
    expect(createIdentity(3)).toEqual([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  });

  it.each([[0, 2], [2, 0], [-1, 2], [1.5, 2]])('rejects invalid dimensions %j', (rows, columns) => {
    expect(() => createMatrix(rows!, columns!)).toThrow(MatrixError);
  });

  it('validates empty, ragged, and non-finite matrices and accepts rectangular matrices', () => {
    expect(validateMatrix([]).valid).toBe(false);
    expect(validateMatrix([[]]).valid).toBe(false);
    expect(validateMatrix([[1, 2], [3]]).valid).toBe(false);
    expect(validateMatrix([[1, Number.POSITIVE_INFINITY]]).valid).toBe(false);
    expect(validateMatrix([[-1.5], [0.25]]).valid).toEqual(true);
    expect(validateMatrix([[1, 2, 3], [4, 5, 6]])).toMatchObject({ valid: true, dimensions: { rows: 2, columns: 3 } });
  });

  it('clones matrix rows without mutating or sharing the source rows', () => {
    const source = [[1, 2], [3, 4]];
    const clone = cloneMatrix(source);
    expect(clone).toEqual(source);
    expect(clone[0]).not.toBe(source[0]);
  });
});

describe('fundamental operations', () => {
  it('adds and subtracts rectangular matrices with negative and decimal entries', () => {
    const a = [[1.5, -2], [0, 4]];
    const b = [[-0.5, 3], [2, 1.25]];
    expect(addMatrices(a, b)).toEqual([[1, 1], [2, 5.25]]);
    expect(subtractMatrices(a, b)).toEqual([[2, -5], [-2, 2.75]]);
  });

  it('rejects addition and subtraction when dimensions differ', () => {
    expect(() => addMatrices([[1, 2]], [[1], [2]])).toThrow(/same dimensions/);
    expect(() => subtractMatrices([[1]], [[1, 2]])).toThrow(MatrixError);
  });

  it('multiplies compatible rectangular matrices', () => {
    expect(multiplyMatrices([[1, 2, 3], [-1, 0, 2]], [[2, 1], [0, -1], [4, 3]])).toEqual([[14, 8], [6, 5]]);
    expect(multiplyMatrices([[2]], [[-3]])).toEqual([[-6]]);
  });

  it('rejects incompatible multiplication dimensions', () => {
    expect(() => multiplyMatrices([[1, 2]], [[1, 2]])).toThrow(/column count/);
  });

  it('scales matrices and rejects non-finite scalars', () => {
    expect(scaleMatrix([[-2, 0.5]], -2)).toEqual([[4, -1]]);
    expect(() => scaleMatrix([[1]], Number.NaN)).toThrow(/finite number/);
  });
  it('rejects arithmetic overflow instead of returning invalid matrices', () => {
    expect(() => addMatrices([[1e308]], [[1e308]])).toThrow(/non-finite value/i);
    expect(() => scaleMatrix([[1e308]], 2)).toThrow(/non-finite value/i);
  });

  it('transposes rectangular, row, and column matrices', () => {
    expect(transposeMatrix([[1, 2, 3], [-4, 5, 6]])).toEqual([[1, -4], [2, 5], [3, 6]]);
    expect(transposeMatrix([[1, 2]])).toEqual([[1], [2]]);
    expect(transposeMatrix([[1], [2]])).toEqual([[1, 2]]);
  });

  it('compares values with configurable floating point tolerance', () => {
    expect(matricesEqual([[1]], [[1 + 1e-12]])).toBe(true);
    expect(matricesEqual([[1]], [[1.01]], 1e-3)).toBe(false);
    expect(() => matricesEqual([[1]], [[1]], -1)).toThrow(RangeError);
  });

  it('calculates trace and rejects non-square matrices', () => {
    expect(matrixTrace([[1.5, 3], [-8, -2]])).toBe(-0.5);
    expect(() => matrixTrace([[1, 2]])).toThrow(/square/);
  });

  it('does not mutate operands and records real operation inputs in solution data', () => {
    const a = [[1, 2]]; const b = [[3, 4]];
    const result = addMatricesWithSolution(a, b);
    expect(a).toEqual([[1, 2]]);
    expect(result.solution.steps[0]?.inputs).toEqual([a, b]);
    expect(result.solution.steps[0]?.after).toEqual([[4, 6]]);
    expect(multiplyMatricesWithSolution([[1, 2]], [[3], [4]]).value).toEqual([[11]]);
    expect(scaleMatrixWithSolution([[1]], 3).solution.steps[0]?.metadata).toEqual({ scalar: 3 });
  });
});

describe('matrix properties', () => {
  it('classifies square matrices', () => {
    expect(isSquare([[1, 2], [3, 4]])).toBe(true);
    expect(isSquare([[1, 2, 3]])).toBe(false);
  });

  it('detects symmetric and skew-symmetric matrices', () => {
    expect(isSymmetric([[2, 1], [1, 3]])).toBe(true);
    expect(isSymmetric([[1, 2], [0, 1]])).toBe(false);
    expect(isSkewSymmetric([[0, 2], [-2, 0]])).toBe(true);
  });

  it('detects identity, diagonal, triangular, zero, and orthogonal matrices', () => {
    expect(isIdentity([[1, 0], [0, 1]])).toBe(true);
    expect(isDiagonal([[2, 0], [0, -3]])).toBe(true);
    expect(isUpperTriangular([[1, 2], [0, 3]])).toBe(true);
    expect(isLowerTriangular([[1, 0], [-2, 3]])).toBe(true);
    expect(isZeroMatrix([[0, 1e-12], [0, 0]])).toBe(true);
    expect(isOrthogonal([[0, -1], [1, 0]])).toBe(true);
    expect(isOrthogonal([[1, 1], [0, 1]])).toBe(false);
    expect(isOrthogonal([[1, 0, 0], [0, 1, 0]])).toBe(false);
  });
});
