import { MatrixError } from '../../matrix/errors/MatrixError';
import { assertValidMatrix } from '../../matrix/operations/helpers';
import type { Matrix } from '../../matrix/types/Matrix';
import type { SolutionStep } from '../../solutions/models/SolutionStep';
import type { RowReductionInput, RowReductionResult } from './types';

export interface ReductionOptions {
  readonly reduced: boolean;
  readonly pivoting: 'first-nonzero' | 'partial';
}

function clean(value: number, tolerance: number): number { return Math.abs(value) <= tolerance ? 0 : value; }

export function reduceRows(input: RowReductionInput, options: ReductionOptions): RowReductionResult {
  assertValidMatrix(input.matrix);
  const tolerance = input.tolerance ?? 1e-10;
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new MatrixError('Tolerance must be a finite non-negative number.', 'INVALID_TOLERANCE');

  const matrix = input.matrix.map((row) => [...row]);
  const steps: SolutionStep[] = [];
  const pivotColumns: number[] = [];
  let pivotRow = 0;
  const rows = matrix.length;
  const columns = matrix[0]!.length;
  const snapshot = (): Matrix => matrix.map((row) => [...row]);
  const record = (operationType: SolutionStep['operationType'], operation: string, explanation: string, before: Matrix, notation: string, metadata: SolutionStep['metadata']) => {
    steps.push({ number: steps.length + 1, operationType, operation, explanation, before, after: snapshot(), notation, metadata });
  };

  for (let column = 0; column < columns && pivotRow < rows; column += 1) {
    let selectedRow = -1;
    let largestMagnitude = tolerance;
    for (let candidate = pivotRow; candidate < rows; candidate += 1) {
      const magnitude = Math.abs(matrix[candidate]![column]!);
      if (magnitude > largestMagnitude && (options.pivoting === 'first-nonzero' || magnitude > Math.abs(matrix[selectedRow]?.[column] ?? 0))) {
        selectedRow = candidate;
        largestMagnitude = magnitude;
        if (options.pivoting === 'first-nonzero') break;
      }
    }
    if (selectedRow < 0) {
      continue;
    }

    if (selectedRow !== pivotRow) {
      const before = snapshot();
      [matrix[pivotRow], matrix[selectedRow]] = [matrix[selectedRow]!, matrix[pivotRow]!];
      record('row-swap', `Swap rows ${pivotRow + 1} and ${selectedRow + 1}.`, 'Move a nonzero pivot candidate into the current pivot row.', before, `R${pivotRow + 1} ↔ R${selectedRow + 1}`, { pivotRow: pivotRow + 1, targetRow: selectedRow + 1, pivotColumn: column + 1, pivot: matrix[pivotRow]![column]! });
    }

    const pivot = matrix[pivotRow]![column]!;
    pivotColumns.push(column);
    if (options.reduced && Math.abs(pivot - 1) > tolerance) {
      const before = snapshot();
      for (let currentColumn = 0; currentColumn < columns; currentColumn += 1) matrix[pivotRow]![currentColumn] = clean(matrix[pivotRow]![currentColumn]! / pivot, tolerance);
      record('row-scale', `Scale row ${pivotRow + 1} by 1/${pivot}.`, 'Normalize the pivot row so its leading entry is one.', before, `R${pivotRow + 1} → (1/${pivot})R${pivotRow + 1}`, { pivotRow: pivotRow + 1, pivotColumn: column + 1, pivot, multiplier: 1 / pivot });
    }

    const firstTarget = options.reduced ? 0 : pivotRow + 1;
    for (let targetRow = firstTarget; targetRow < rows; targetRow += 1) {
      if (targetRow === pivotRow) continue;
      const entry = matrix[targetRow]![column]!;
      if (Math.abs(entry) <= tolerance) continue;
      const factor = options.reduced ? -entry : -entry / pivot;
      const before = snapshot();
      for (let currentColumn = 0; currentColumn < columns; currentColumn += 1) {
        matrix[targetRow]![currentColumn] = clean(matrix[targetRow]![currentColumn]! + factor * (options.reduced ? matrix[pivotRow]![currentColumn]! : matrix[pivotRow]![currentColumn]!), tolerance);
      }
      const operationFactor = options.reduced ? entry : entry / pivot;
      record('row-replacement', `Replace row ${targetRow + 1} using row ${pivotRow + 1}.`, 'Eliminate the entry in the pivot column using an elementary row replacement.', before, `R${targetRow + 1} → R${targetRow + 1} - (${operationFactor})R${pivotRow + 1}`, { pivotRow: pivotRow + 1, targetRow: targetRow + 1, pivotColumn: column + 1, pivot, factor: operationFactor, multiplier: -operationFactor });
    }

    pivotRow += 1;
  }

  if (matrix.some((row) => row.some((value) => !Number.isFinite(value)))) {
    throw new MatrixError('Row reduction exceeded the finite numeric range.', 'NUMERIC_OVERFLOW');
  }
  return { matrix: snapshot(), rank: pivotColumns.length, pivotColumns, solution: { steps } };
}
