import { describe, expect, it } from 'vitest';
import { VectorError } from '../errors/VectorError';
import { linearIndependence } from './linearIndependence';
import { linearDependence } from './linearDependence';
import { span } from './span';
import { basis } from './basis';
import { dimensionOfSpan } from './dimension';
import { coordinatesRelativeToBasis } from './coordinates';
import { vectorSpaceRegistry } from './algorithms';

describe('vector space calculations using shared RREF', () => {
  it('determines independence for 2D, 3D, and N-dimensional vector sets', () => {
    expect(linearIndependence({ vectors: [[1, 0], [0, 1]] }).independent).toBe(true);
    expect(linearIndependence({ vectors: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }).rank).toBe(3);
    expect(linearIndependence({ vectors: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]] }).independent).toBe(true);
    expect(linearIndependence({ vectors: [[1, 2], [2, 4]] }).independent).toBe(false);
  });

  it('reports dependence and extracts a basis from dependent spanning vectors', () => {
    const result = linearDependence({ vectors: [[1, 0], [0, 1], [1, 1]] });
    expect(result.dependent).toBe(true);
    expect(result.rank).toBe(2);
    expect(basis({ vectors: [[1, 0], [0, 1], [1, 1]] }).basisVectors).toEqual([[1, 0], [0, 1]]);
  });

  it('calculates span and dimension from column rank', () => {
    const set = [[1, 2, 3], [2, 4, 6], [0, 1, 1]] as const;
    expect(span({ vectors: set }).rank).toBe(2);
    expect(span({ vectors: set }).basisVectors).toEqual([[1, 2, 3], [0, 1, 1]]);
    expect(dimensionOfSpan({ vectors: set }).dimension).toBe(2);
  });

  it('calculates coordinates in a full or partial basis', () => {
    expect(coordinatesRelativeToBasis({ vectors: [[1, 0], [0, 1]], target: [3, -2] }).coordinates).toEqual([3, -2]);
    expect(coordinatesRelativeToBasis({ vectors: [[1, 0, 0], [0, 1, 0]], target: [3, -2, 0] }).coordinates).toEqual([3, -2]);
    expect(() => coordinatesRelativeToBasis({ vectors: [[1, 0], [2, 0]], target: [1, 1] })).toThrow(/linearly independent/);
    expect(() => coordinatesRelativeToBasis({ vectors: [[1, 0], [0, 1]], target: [1, 1, 1] })).toThrow(/dimension/);
    expect(() => coordinatesRelativeToBasis({ vectors: [[1, 0, 0], [0, 1, 0]], target: [1, 1, 1] })).toThrow(/not in the span/);
  });

  it('records the constructed matrix and shared RREF row operations', () => {
    const result = coordinatesRelativeToBasis({ vectors: [[1, 0], [1, 1]], target: [4, 3] });
    expect(result.coordinates).toEqual([1, 3]);
    expect(result.solution.steps.some((step) => step.operationType === 'vector-space-analysis')).toBe(true);
    expect(result.solution.steps.some((step) => step.operationType === 'row-replacement')).toBe(true);
  });

  it('rejects empty vector sets, inconsistent dimensions, and invalid tolerance', () => {
    expect(() => span({ vectors: [] })).toThrow(VectorError);
    expect(() => basis({ vectors: [[1, 2], [3]] })).toThrow(/dimension/);
    expect(() => dimensionOfSpan({ vectors: [[1]], tolerance: -1 })).toThrow(/[Tt]olerance/);
  });

  it('registers vector-space algorithms through the existing algorithm registry contract', () => {
    expect(vectorSpaceRegistry.forOperation('vector-space')).toHaveLength(6);
    expect(vectorSpaceRegistry.get('vector-space.coordinates')?.execute({ vectors: [[1, 0], [0, 1]], target: [2, 3] }).value).toMatchObject({ kind: 'coordinates', coordinates: [2, 3] });
  });
});
