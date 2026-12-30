import { describe, expect, it } from 'vitest';
import { matricesEqual } from '../../matrix/operations/equals';
import { isZeroMatrix } from '../../matrix/properties/matrixProperties';
import { MatrixError } from '../../matrix/errors/MatrixError';
import { rowReductionRegistry } from './registry';
import { refAlgorithm } from './refAlgorithm';
import { rrefAlgorithm } from './rrefAlgorithm';
import { gaussianEliminationAlgorithm } from './gaussianEliminationAlgorithm';
import { gaussJordanAlgorithm } from './gaussJordanAlgorithm';
import type { RowReductionAlgorithm } from './algorithmHelpers';
import type { Matrix } from '../../matrix/types/Matrix';
import type { SolutionStep } from '../../solutions/models/SolutionStep';

const tolerance = 1e-9;

function applyRecordedStep(step: SolutionStep): Matrix {
  if (!step.before || !step.after || !step.operationType) throw new Error('Expected a complete row operation step.');
  const matrix = step.before.map((row) => [...row]);
  const pivotRow = Number(step.metadata?.pivotRow) - 1;
  const targetRow = Number(step.metadata?.targetRow) - 1;
  if (step.operationType === 'row-swap') [matrix[pivotRow], matrix[targetRow]] = [matrix[targetRow]!, matrix[pivotRow]!];
  if (step.operationType === 'row-scale') matrix[pivotRow] = matrix[pivotRow]!.map((value) => Math.abs(value * Number(step.metadata?.multiplier)) <= tolerance ? 0 : value * Number(step.metadata?.multiplier));
  if (step.operationType === 'row-replacement') matrix[targetRow] = matrix[targetRow]!.map((value, column) => {
    const result = value + Number(step.metadata?.multiplier) * matrix[pivotRow]![column]!;
    return Math.abs(result) <= tolerance ? 0 : result;
  });
  expect(matricesEqual(matrix, step.after, tolerance)).toBe(true);
  return matrix;
}

function assertEchelon(matrix: Matrix, reduced: boolean): void {
  let lastPivot = -1;
  let zeroRowSeen = false;
  matrix.forEach((row, index) => {
    const pivot = row.findIndex((value) => Math.abs(value) > tolerance);
    if (pivot < 0) { zeroRowSeen = true; return; }
    expect(zeroRowSeen).toBe(false);
    expect(pivot).toBeGreaterThan(lastPivot);
    expect(row.slice(0, pivot).every((value) => Math.abs(value) <= tolerance)).toBe(true);
    for (let below = index + 1; below < matrix.length; below += 1) expect(Math.abs(matrix[below]![pivot]!)).toBeLessThanOrEqual(tolerance);
    if (reduced) {
      expect(Math.abs(row[pivot]! - 1)).toBeLessThanOrEqual(tolerance);
      for (let other = 0; other < matrix.length; other += 1) if (other !== index) expect(Math.abs(matrix[other]![pivot]!)).toBeLessThanOrEqual(tolerance);
    }
    lastPivot = pivot;
  });
}

function expectTraceEndsAt(algorithm: RowReductionAlgorithm, input: Matrix, expectedRank: number, reduced: boolean): void {
  const { value } = algorithm.execute({ matrix: input, tolerance });
  assertEchelon(value.matrix, reduced);
  expect(value.rank).toBe(expectedRank);
  expect(value.pivotColumns).toHaveLength(expectedRank);
  if (value.solution.steps.length > 0) {
    value.solution.steps.forEach((step) => {
      expect(step.number).toBeGreaterThan(0);
      expect(step.before).toBeDefined();
      expect(step.after).toBeDefined();
      expect(step.notation).toBeTruthy();
      expect(step.metadata?.pivotColumn).toBeTypeOf('number');
      expect(matricesEqual(applyRecordedStep(step), step.after!, tolerance)).toBe(true);
    });
    expect(value.solution.steps.at(-1)?.after).toEqual(value.matrix);
  } else {
    expect(matricesEqual(value.matrix, input, tolerance)).toBe(true);
  }
}

describe('REF and RREF algorithms', () => {
  it('produces row echelon form for a basic square matrix', () => {
    const result = refAlgorithm.execute({ matrix: [[1, 2], [3, 4]] }).value;
    assertEchelon(result.matrix, false);
    expect(result.rank).toBe(2);
  });

  it('produces reduced row echelon form with unit pivots and cleared pivot columns', () => {
    const result = rrefAlgorithm.execute({ matrix: [[1, 2], [3, 4]] }).value;
    assertEchelon(result.matrix, true);
    expect(result.matrix).toEqual([[1, 0], [0, 1]]);
  });

  it('handles rectangular, rank-deficient matrices with a zero pivot column', () => {
    expectTraceEndsAt(refAlgorithm, [[0, 1, 2], [0, 2, 4]], 1, false);
    expectTraceEndsAt(rrefAlgorithm, [[0, 1, 2], [0, 2, 4]], 1, true);
  });

  it('swaps rows when the first pivot candidate is zero', () => {
    const result = gaussianEliminationAlgorithm.execute({ matrix: [[0, 2], [1, 3]] }).value;
    expect(result.solution.steps[0]?.operationType).toBe('row-swap');
    expect(result.solution.steps[0]?.notation).toBe('R1 ↔ R2');
    assertEchelon(result.matrix, false);
  });

  it('uses partial pivoting to select a larger pivot magnitude', () => {
    const result = gaussianEliminationAlgorithm.execute({ matrix: [[0.1, 1], [5, 2]] }).value;
    expect(result.solution.steps[0]?.operationType).toBe('row-swap');
    expect(result.solution.steps[0]?.metadata?.pivot).toBe(5);
  });

  it('handles zero, singular, dependent, and already reduced matrices', () => {
    expectTraceEndsAt(refAlgorithm, [[0, 0], [0, 0]], 0, false);
    expect(isZeroMatrix(rrefAlgorithm.execute({ matrix: [[0, 0], [0, 0]] }).value.matrix)).toBe(true);
    expectTraceEndsAt(rrefAlgorithm, [[1, 2], [2, 4]], 1, true);
    expectTraceEndsAt(refAlgorithm, [[1, 2], [0, 1]], 2, false);
    expectTraceEndsAt(rrefAlgorithm, [[1, 0], [0, 1]], 2, true);
  });

  it('handles decimal and negative entries within numerical tolerance', () => {
    expectTraceEndsAt(rrefAlgorithm, [[0.2, 0.6], [-0.4, -1.2]], 1, true);
    const result = rrefAlgorithm.execute({ matrix: [[0.1, 0.2], [0.3, 0.7]] }).value;
    assertEchelon(result.matrix, true);
    expect(result.rank).toBe(2);
  });

  it('returns distinct named REF, RREF, Gaussian, and Gauss-Jordan implementations', () => {
    expect(new Set([refAlgorithm.descriptor.id, rrefAlgorithm.descriptor.id, gaussianEliminationAlgorithm.descriptor.id, gaussJordanAlgorithm.descriptor.id]).size).toBe(4);
    expect(rowReductionRegistry.forOperation('row-reduction')).toHaveLength(4);
    expect(rowReductionRegistry.get(gaussJordanAlgorithm.descriptor.id)).toBe(gaussJordanAlgorithm);
    expect(gaussJordanAlgorithm.execute({ matrix: [[1, 2], [3, 4]] }).value.matrix).toEqual(rrefAlgorithm.execute({ matrix: [[1, 2], [3, 4]] }).value.matrix);
  });

  it('validates dimensions and tolerance before execution', () => {
    expect(refAlgorithm.validate({ matrix: [[1], [2, 3]] })).toHaveLength(1);
    expect(refAlgorithm.validate({ matrix: [[1]], tolerance: -1 })).toHaveLength(1);
    expect(() => refAlgorithm.execute({ matrix: [[1]], tolerance: Number.NaN })).toThrow(MatrixError);
  });

  it('rejects non-finite row-reduction results caused by overflow', () => {
    expect(() => refAlgorithm.execute({ matrix: [[1, 1e308], [2, -1e308]] })).toThrow(/finite numeric range/i);
  });

  it('records row-operation snapshots that chain from input to final output', () => {
    const input = [[0, 2], [4, 6]];
    const value = rrefAlgorithm.execute({ matrix: input }).value;
    let current: Matrix = input;
    for (const step of value.solution.steps) {
      expect(step.before).toEqual(current);
      current = applyRecordedStep(step);
    }
    expect(current).toEqual(value.matrix);
  });
});
