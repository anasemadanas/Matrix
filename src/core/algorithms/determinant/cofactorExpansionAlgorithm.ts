import type { Matrix } from '../../matrix/types/Matrix';
import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import { assertDeterminantInput, copy, determinantStep, finishResult, validateDeterminantInput, withNearZeroWarning } from './shared';
import type { CofactorExpansion, DeterminantInput, DeterminantResult } from './types';

interface ExpansionChoice { readonly axis: 'row' | 'column'; readonly index: number; }

function minorOf(matrix: readonly (readonly number[])[], rowToRemove: number, columnToRemove: number) {
  return matrix.filter((_, row) => row !== rowToRemove).map((row) => row.filter((_, column) => column !== columnToRemove));
}

function chooseExpansion(matrix: readonly (readonly number[])[], requested: CofactorExpansion | undefined): ExpansionChoice {
  const size = matrix.length;
  if (requested === 'first-row' || requested === undefined) return { axis: 'row', index: 0 };
  if (typeof requested === 'object') return { axis: requested.axis, index: requested.index - 1 };
  let best: ExpansionChoice = { axis: 'row', index: 0 };
  let fewestNonzero = Number.POSITIVE_INFINITY;
  for (let index = 0; index < size; index += 1) {
    const rowCount = matrix[index]!.filter((value) => value !== 0).length;
    if (rowCount < fewestNonzero) { fewestNonzero = rowCount; best = { axis: 'row', index }; }
    const columnCount = matrix.filter((row) => row[index] !== 0).length;
    if (columnCount < fewestNonzero) { fewestNonzero = columnCount; best = { axis: 'column', index }; }
  }
  return best;
}

function expand(matrix: readonly (readonly number[])[], requested: CofactorExpansion | undefined, steps: Parameters<typeof determinantStep>[0], minors: Matrix[]): number {
  if (matrix.length === 1) {
    const value = matrix[0]![0]!;
    determinantStep(steps, 'determinant-base', 'Evaluate 1×1 determinant', `The determinant of a 1×1 matrix is its only entry, ${value}.`, matrix, matrix, `det([${value}]) = ${value}`, { determinant: value });
    return value;
  }

  const choice = chooseExpansion(matrix, requested);
  const terms = choice.axis === 'row' ? matrix[choice.index]!.map((coefficient, column) => ({ row: choice.index, column, coefficient })) : matrix.map((row, rowIndex) => ({ row: rowIndex, column: choice.index, coefficient: row[choice.index]! }));
  let total = 0;
  for (const term of terms) {
    const minor = minorOf(matrix, term.row, term.column);
    minors.push(copy(minor));
    const sign = (term.row + term.column) % 2 === 0 ? 1 : -1;
    const cofactor = sign * term.coefficient;
    const minorDeterminant = term.coefficient === 0 ? undefined : expand(minor, 'auto', steps, minors);
    const minorValue = minorDeterminant ?? 0;
    const termValue = cofactor * minorValue;
    total += termValue;
    const minorExplanation = minorDeterminant === undefined ? 'The coefficient is zero, so this term is zero and its minor determinant need not be evaluated.' : `The minor determinant is ${minorDeterminant}.`;
    determinantStep(steps, 'cofactor-expansion', `Expand using a cofactor at row ${term.row + 1}, column ${term.column + 1}.`, `Sign is ${sign > 0 ? '+' : '−'}; coefficient is ${term.coefficient}; ${minorExplanation} Contribution is ${termValue}.`, matrix, minor, `a${term.row + 1},${term.column + 1} → (${sign})(${term.coefficient}) det(M${term.row + 1},${term.column + 1}) = ${termValue}`, { row: term.row + 1, column: term.column + 1, sign, coefficient: term.coefficient, cofactor, minorDeterminant: minorDeterminant ?? 'not evaluated: zero coefficient', termValue, subtotal: total });
  }
  return total;
}

export const cofactorExpansionAlgorithm: MatrixAlgorithm<DeterminantInput, DeterminantResult> = {
  descriptor: { id: 'determinant.cofactor-expansion', name: 'Cofactor expansion', description: 'Recursive Laplace expansion along a selected or automatically chosen row or column.', operation: 'determinant' },
  validate: validateDeterminantInput,
  execute: (input) => {
    const tolerance = assertDeterminantInput(input);
    const steps: Parameters<typeof determinantStep>[0] = [];
    const minors: Matrix[] = [];
    const value = expand(input.matrix, input.expansion, steps, minors);
    const warnings: string[] = [];
    withNearZeroWarning(value, tolerance, warnings);
    determinantStep(steps, 'determinant-product', 'Conclude determinant', `The recursive cofactor contributions sum to ${value}.`, input.matrix, input.matrix, `det(A) = ${value}`, { determinant: value });
    const result = finishResult('cofactor-expansion', input.matrix, value, steps, minors, warnings, `The determinant is ${value}, obtained by recursive Laplace expansion.`);
    return { value: result, solution: result.solution };
  },
};
