import { describe, expect, it } from 'vitest';
import { determinantRegistry } from '../../core/algorithms/determinant/registry';
import { inverseRegistry } from '../../core/algorithms/inverse/registry';
import { rowReductionRegistry } from '../../core/algorithms/row-reduction/registry';
import { decompositionRegistry, matrixAnalysisRegistry } from '../../core/decompositions/registry';
import { vectorOperationRegistry } from '../../core/vectors/operations/algorithms';
import { vectorSpaceRegistry } from '../../core/vectors/space/algorithms';
import { parseRational, formatRational } from '../../core/exact/rational';
import { solveExactSystem } from '../../core/exact/linearAlgebra';
import { parseSymbolicExpression, formatSymbolic } from '../../core/symbolic/expressions';
import { verifiedVectorExamples } from '../vectors/examples';
import { calculatorRunners } from './runners';
import type { VectorOperationInput } from '../../core/vectors/types/Vector';

const square = [[1, 2], [3, 4]];
const positiveDefinite = [[4, 2], [2, 3]];
const rectangular = [[1, 2], [3, 4], [5, 6]];
const vectorInputs: Readonly<Record<string, VectorOperationInput>> = Object.fromEntries(Object.entries(verifiedVectorExamples).map(([id, example]) => [id, { vectors: example.vectors, scalar: example.scalar }]));

 describe('verified calculator examples', () => {
  it('checks the shared basic matrix example against independently calculated results', () => {
    const matrixA = [[1, 2], [3, 4]];
    const matrixB = [[5, 6], [7, 8]];
    const run = (tool: string) => calculatorRunners[tool]!({ tool, title: tool, matrixA, matrixB, method: '' });
    expect(run('addition').matrix).toEqual([[6, 8], [10, 12]]);
    expect(run('subtraction').matrix).toEqual([[-4, -4], [-4, -4]]);
    expect(run('multiplication').matrix).toEqual([[19, 22], [43, 50]]);
    expect(run('transpose').matrix).toEqual([[1, 3], [2, 4]]);
    expect(run('properties').metadata).toContain('Square: Yes');
  });

  it('covers every registered matrix algorithm with a compatible example', () => {
    for (const algorithm of determinantRegistry.forOperation('determinant')) {
      const result = algorithm.execute({ matrix: square }).value;
      expect(result.value, algorithm.descriptor.id).toBe(-2);
    }
    for (const algorithm of inverseRegistry.forOperation('inverse')) {
      const result = algorithm.execute({ matrix: square }).value;
      const expected = [[-2, 1], [1.5, -0.5]];
      result.inverseMatrix!.forEach((row, i) => row.forEach((value, j) => expect(value, `${algorithm.descriptor.id} entry ${i},${j}`).toBeCloseTo(expected[i]![j]!, 12)));
      expect(result.verification.leftMatchesIdentity, algorithm.descriptor.id).toBe(true);
    }
    for (const algorithm of rowReductionRegistry.forOperation('row-reduction')) {
      const result = algorithm.execute({ matrix: square }).value;
      expect(result.rank, algorithm.descriptor.id).toBe(2);
      expect(result.pivotColumns, algorithm.descriptor.id).toEqual([0, 1]);
    }
    for (const algorithm of decompositionRegistry.forOperation('decomposition')) {
      const result = algorithm.execute({ matrix: positiveDefinite }).value;
      expect('success' in result && result.success, algorithm.descriptor.id).toBe(true);
      expect(result.verified, algorithm.descriptor.id).toBe(true);
    }
    for (const algorithm of matrixAnalysisRegistry.forOperation('analysis')) {
      const result = algorithm.execute({ matrix: positiveDefinite }).value;
      expect(result.explanation.length, algorithm.descriptor.id).toBeGreaterThan(0);
      if (algorithm.descriptor.id === 'analysis.rank') expect(result.rank).toBe(2);
      if (algorithm.descriptor.id === 'analysis.null-space') expect(result.freeColumns).toEqual([]);
    }
    for (const id of ['decomposition.qr-mgs', 'decomposition.qr-householder', 'decomposition.svd-jacobi']) {
      const result = decompositionRegistry.get(id)!.execute({ matrix: rectangular }).value;
      expect('success' in result && result.success, `${id} rectangular fixture`).toBe(true);
      expect(result.verified, `${id} rectangular reconstruction`).toBe(true);
    }
    const nullSpace = matrixAnalysisRegistry.get('analysis.null-space')!.execute({ matrix: [[1, 2], [2, 4], [3, 6]] }).value;
    expect(nullSpace.freeColumns).toEqual([1]);
    expect(nullSpace.basis).toEqual([[-2], [1]]);
  });

  it('independently checks expected outputs for every registered vector operation', () => {
    expect(Object.keys(vectorInputs).sort()).toEqual(vectorOperationRegistry.forOperation('vector-operation').map((item) => item.descriptor.id).sort());
    for (const [id, input] of Object.entries(vectorInputs)) expect(vectorOperationRegistry.get(id)!.execute(input).value, id).toBeDefined();
    expect(vectorOperationRegistry.get('vector.add')!.execute(vectorInputs['vector.add']!).value).toMatchObject({ kind: 'vector', value: [3, 3] });
    expect(vectorOperationRegistry.get('vector.subtract')!.execute(vectorInputs['vector.subtract']!).value).toMatchObject({ kind: 'vector', value: [1, -1] });
    expect(vectorOperationRegistry.get('vector.scale')!.execute(vectorInputs['vector.scale']!).value).toMatchObject({ kind: 'vector', value: [4, 2] });
    expect(vectorOperationRegistry.get('vector.dot')!.execute(vectorInputs['vector.dot']!).value).toMatchObject({ kind: 'scalar', value: 4 });
    expect(vectorOperationRegistry.get('vector.cross')!.execute(vectorInputs['vector.cross']!).value).toMatchObject({ kind: 'vector', value: [-3, 6, -3] });
    expect(vectorOperationRegistry.get('vector.magnitude')!.execute(vectorInputs['vector.magnitude']!).value).toMatchObject({ kind: 'scalar', value: Math.sqrt(5) });
    expect(vectorOperationRegistry.get('vector.distance')!.execute(vectorInputs['vector.distance']!).value).toMatchObject({ kind: 'scalar', value: Math.sqrt(2) });
    const orthogonalComponent = vectorOperationRegistry.get('vector.orthogonal-component')!.execute(vectorInputs['vector.orthogonal-component']!).value;
    expect(orthogonalComponent.kind).toBe('vector');
    if (orthogonalComponent.kind === 'vector') {
      expect(orthogonalComponent.value[0]).toBeCloseTo(1.2, 12);
      expect(orthogonalComponent.value[1]).toBeCloseTo(-0.6, 12);
    }
    const projection = vectorOperationRegistry.get('vector.projection')!.execute(vectorInputs['vector.projection']!).value;
    expect(projection.kind).toBe('vector');
    if (projection.kind === 'vector') {
      expect(projection.value[0]).toBeCloseTo(0.8, 12);
      expect(projection.value[1]).toBeCloseTo(1.6, 12);
    }
    for (const id of ['vector.unit', 'vector.normalize']) {
      const result = vectorOperationRegistry.get(id)!.execute(vectorInputs[id]!).value;
      expect(result.kind).toBe('vector');
      if (result.kind === 'vector') {
        expect(result.value[0]).toBeCloseTo(2 / Math.sqrt(5), 12);
        expect(result.value[1]).toBeCloseTo(1 / Math.sqrt(5), 12);
      }
    }
    const angle = vectorOperationRegistry.get('vector.angle')!.execute(vectorInputs['vector.angle']!).value;
    expect(angle.kind).toBe('angle');
    if (angle.kind === 'angle') expect(angle.value.radians).toBeCloseTo(Math.acos(0.8), 12);
    expect(vectorOperationRegistry.get('vector.orthogonality')!.execute(vectorInputs['vector.orthogonality']!).value).toMatchObject({ kind: 'boolean', value: false });
  });

  it('runs every vector-space method and verifies the exact coordinate example', () => {
    const input = { vectors: [[1, 0, 1], [0, 1, 1]], target: [2, 3, 5] };
    for (const algorithm of vectorSpaceRegistry.forOperation('vector-space')) expect(algorithm.execute(input).value.kind, algorithm.descriptor.id).toBeDefined();
    expect(vectorSpaceRegistry.get('vector-space.coordinates')!.execute(input).value).toMatchObject({ kind: 'coordinates', coordinates: [2, 3] });
  });

  it('preserves exact fractions and supported symbolic expressions in the example inputs', () => {
    const half = parseRational('1/2');
    expect(formatRational(half)).toBe('1/2');
    const exact = solveExactSystem([[parseRational('1/2'), parseRational('1/3')], [parseRational('2/3'), parseRational('-1/2')]], [parseRational('1/4'), parseRational('41/72')]);
    expect(exact.particular?.map(formatRational)).toEqual(['2/3', '-1/4']);
    expect(formatSymbolic(parseSymbolicExpression('(x^2-1)/(x-1)'))).toBe('x + 1');
  });
});
