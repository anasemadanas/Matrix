import { describe, expect, it } from 'vitest';
import { VectorError } from './errors/VectorError';
import { validateVector } from './validators/validateVector';
import { addVectors } from './operations/addVectors';
import { subtractVectors } from './operations/subtractVectors';
import { scaleVector } from './operations/scaleVector';
import { dotProduct } from './operations/dotProduct';
import { crossProduct } from './operations/crossProduct';
import { vectorMagnitude } from './operations/magnitude';
import { unitVector } from './operations/unitVector';
import { normalizeVector } from './operations/normalizeVector';
import { angleBetween } from './operations/angleBetween';
import { distanceBetween } from './operations/distance';
import { projectVector } from './operations/projection';
import { orthogonalProjection } from './operations/orthogonalProjection';
import { areOrthogonal } from './operations/orthogonality';
import { vectorOperationRegistry } from './operations/algorithms';

describe('vector validation and arithmetic', () => {
  it('accepts 2D, 3D, and N-dimensional decimal and negative vectors', () => {
    expect(validateVector([1, -2])).toEqual([]);
    expect(validateVector([1, 2.5, -3])).toEqual([]);
    expect(validateVector(Array.from({ length: 8 }, (_, index) => index - 3.5))).toEqual([]);
    expect(validateVector([], 0)).toHaveLength(1);
    expect(validateVector([1, 2], 3)[0]).toMatch(/Expected dimension/);
    expect(validateVector([1, Number.NaN])[0]).toMatch(/finite/);
  });

  it('adds and subtracts vectors component-wise', () => {
    expect(addVectors([1, -2, 0.5], [3, 4, -1]).value).toEqual([4, 2, -0.5]);
    expect(subtractVectors([1, -2], [3, 4]).value).toEqual([-2, -6]);
    expect(addVectors([1, 2], [3, 4]).solution.steps[0]?.notation).toContain('u + v');
  });

  it('rejects incompatible dimensions for component-wise operations', () => {
    expect(() => addVectors([1, 2], [1, 2, 3])).toThrow(VectorError);
    expect(() => dotProduct([1], [1, 2])).toThrow(/same dimension/);
  });

  it('scales with positive, negative, and zero scalars and rejects invalid scalars', () => {
    expect(scaleVector([-2, 1.5], -3).value).toEqual([6, -4.5]);
    expect(scaleVector([2, 3], 0).value).toEqual([0, 0]);
    expect(() => scaleVector([1], Number.POSITIVE_INFINITY)).toThrow(VectorError);
  });
  it('reports non-finite results caused by arithmetic overflow', () => {
    expect(() => vectorOperationRegistry.get('vector.scale')!.execute({ vectors: [[1e308]], scalar: 2 })).toThrow(/non-finite result/i);
  });

  it('calculates dot and 3D cross products', () => {
    expect(dotProduct([1, 3, -5], [4, -2, -1]).value).toBe(3);
    expect(crossProduct([1, 0, 0], [0, 1, 0]).value).toEqual([0, 0, 1]);
    expect(crossProduct([2, -1, 3], [4, 0, -2]).value).toEqual([2, 16, 4]);
    expect(() => crossProduct([1, 2], [3, 4])).toThrow(/3D/);
  });

  it('calculates stable Euclidean magnitude and unit vectors', () => {
    expect(vectorMagnitude([3, 4]).value).toBe(5);
    expect(vectorMagnitude([1e200, 1e200]).value).toBeCloseTo(Math.sqrt(2) * 1e200, 190);
    expect(unitVector([0, 3, 4]).value).toEqual([0, 0.6, 0.8]);
    expect(normalizeVector([-3, 4]).value).toEqual([-0.6, 0.8]);
    expect(() => unitVector([0, 0])).toThrow(/zero/);
    expect(() => normalizeVector([1e-12], 1e-10)).toThrow(VectorError);
  });

  it('calculates angle in radians and degrees and rejects undefined zero-vector angles', () => {
    const result = angleBetween([1, 0], [0, 2]).value;
    expect(result.radians).toBeCloseTo(Math.PI / 2, 12);
    expect(result.degrees).toBeCloseTo(90, 12);
    expect(angleBetween([1, 0, 0], [1, 0, 0]).value.radians).toBeCloseTo(0);
    expect(() => angleBetween([0, 0], [1, 0])).toThrow(/undefined/);
  });

  it('calculates Euclidean distance', () => {
    expect(distanceBetween([1, 2], [4, 6]).value).toBe(5);
    expect(distanceBetween([1, 2, 3], [-1, 2, 3]).value).toBe(2);
  });

  it('calculates projection and the component orthogonal to the target direction', () => {
    expect(projectVector([3, 4], [1, 0]).value).toEqual([3, 0]);
    expect(orthogonalProjection([3, 4], [1, 0]).value).toEqual([0, 4]);
    expect(() => projectVector([1, 2], [0, 0])).toThrow(VectorError);
  });

  it('tests orthogonality with tolerance and supports zero vectors', () => {
    expect(areOrthogonal([1, 0, 0], [0, 1, 0]).value).toBe(true);
    expect(areOrthogonal([1, 0], [1e-12, 1], 1e-10).value).toBe(true);
    expect(areOrthogonal([1, 1], [1, 0]).value).toBe(false);
    expect(areOrthogonal([0, 0], [1, 2]).value).toBe(true);
  });

  it('registers and executes the independent vector operation algorithms', () => {
    expect(vectorOperationRegistry.forOperation('vector-operation')).toHaveLength(13);
    expect(vectorOperationRegistry.get('vector.cross')?.execute({ vectors: [[1, 0, 0], [0, 1, 0]] }).value).toEqual({ kind: 'vector', value: [0, 0, 1] });
    expect(vectorOperationRegistry.get('vector.cross')?.validate({ vectors: [[1, 2], [3, 4]] })[0]).toMatch(/dimension 3/);
  });
});
