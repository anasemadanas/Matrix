import { MatrixError } from '../matrix/errors/MatrixError';
import { validateMatrix } from '../matrix/validators/validateMatrix';
import { multiplyMatrices } from '../matrix/operations/multiply';
import { transposeMatrix } from '../matrix/operations/transpose';
import type { Matrix } from '../matrix/types/Matrix';
import type { SolutionStep } from '../solutions/models/SolutionStep';
import type { DecompositionInput } from './types';

export function validateDecompositionInput(input: DecompositionInput): readonly string[] {
  const validation = validateMatrix(input.matrix);
  if (!validation.valid) return [validation.message];
  const errors: string[] = [];
  if (input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0)) errors.push('Tolerance must be a finite non-negative number.');
  if (input.maxIterations !== undefined && (!Number.isInteger(input.maxIterations) || input.maxIterations < 1)) errors.push('Maximum iterations must be a positive integer.');
  return errors;
}

export function assertDecompositionInput(input: DecompositionInput): number {
  const errors = validateDecompositionInput(input);
  if (errors.length) throw new MatrixError(errors.join(' '), input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0) ? 'INVALID_TOLERANCE' : 'INVALID_MATRIX');
  return input.tolerance ?? 1e-10;
}

export const clone = (matrix: Matrix): number[][] => matrix.map((row) => [...row]);
export const identity = (size: number): number[][] => Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => Number(row === column)));

export function maxResidual(left: Matrix, right: Matrix): number {
  if (left.length !== right.length || left.some((row, index) => row.length !== right[index]?.length)) return Number.POSITIVE_INFINITY;
  return left.reduce((maximum, row, rowIndex) => row.reduce((max, value, columnIndex) => { const delta = Math.abs(value - right[rowIndex]![columnIndex]!); return Number.isFinite(delta) ? Math.max(max, delta) : Number.POSITIVE_INFINITY; }, maximum), 0);
}

export function verifyProduct(left: Matrix, right: Matrix, expected: Matrix, tolerance: number): { verified: boolean; residual: number } {
  const residual = maxResidual(multiplyMatrices(left, right), expected);
  const scale = expected.flat().reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 1);
  return { verified: residual <= tolerance * scale, residual };
}

export function recordStep(steps: SolutionStep[], operation: string, explanation: string, before: Matrix, after: Matrix, notation: string, metadata?: SolutionStep['metadata'], operationType: SolutionStep['operationType'] = 'decomposition'): void {
  steps.push({ number: steps.length + 1, operationType, operation, explanation, before: clone(before), after: clone(after), notation, ...(metadata ? { metadata } : {}) });
}

export function matrixToColumns(matrix: Matrix): number[][] { return matrix[0]!.map((_, column) => matrix.map((row) => row[column]!)); }
export function columnsToMatrix(columns: readonly (readonly number[])[], rowCount: number): Matrix { return Array.from({ length: rowCount }, (_, row) => columns.map((column) => column[row]!)); }
export function dot(left: readonly number[], right: readonly number[]): number { return left.reduce((sum, value, index) => sum + value * right[index]!, 0); }
export function norm(vector: readonly number[]): number { return vector.reduce((result, value) => Math.hypot(result, value), 0); }
export function reconstructQr(q: Matrix, r: Matrix): Matrix { return multiplyMatrices(q, r); }
export function reconstructSvd(u: Matrix, sigma: Matrix, v: Matrix): Matrix { return multiplyMatrices(multiplyMatrices(u, sigma), transposeMatrix(v)); }
