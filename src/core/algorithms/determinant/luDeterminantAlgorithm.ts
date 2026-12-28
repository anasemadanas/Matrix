import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import type { Matrix } from '../../matrix/types/Matrix';
import { assertDeterminantInput, copy, determinantStep, finishResult, validateDeterminantInput, withNearZeroWarning } from './shared';
import type { DeterminantInput, DeterminantResult, LUFactors } from './types';

export const luDeterminantAlgorithm: MatrixAlgorithm<DeterminantInput, DeterminantResult> = {
  descriptor: { id: 'determinant.lu', name: 'LU decomposition', description: 'Factor P·A = L·U with partial pivoting and use the factor diagonals.', operation: 'determinant' },
  validate: validateDeterminantInput,
  execute: (input) => {
    const tolerance = assertDeterminantInput(input);
    const size = input.matrix.length;
    const upper = input.matrix.map((row) => [...row]);
    const lower = Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => Number(row === column)));
    const permutation = Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => Number(row === column)));
    const steps: Parameters<typeof determinantStep>[0] = [];
    const intermediates: Matrix[] = [];
    const warnings: string[] = [];
    let rowSwaps = 0;
    let singular = false;

    for (let column = 0; column < size; column += 1) {
      let pivotRow = column;
      for (let row = column + 1; row < size; row += 1) {
        if (Math.abs(upper[row]![column]!) > Math.abs(upper[pivotRow]![column]!)) pivotRow = row;
      }
      const candidate = upper[pivotRow]![column]!;
      if (Math.abs(candidate) <= tolerance) {
        singular = true;
        if (candidate !== 0) warnings.push(`Pivot candidate ${candidate} in column ${column + 1} is within tolerance ${tolerance}; it was treated as zero.`);
        continue;
      }
      if (pivotRow !== column) {
        const before = copy(upper);
        [upper[column], upper[pivotRow]] = [upper[pivotRow]!, upper[column]!];
        [permutation[column], permutation[pivotRow]] = [permutation[pivotRow]!, permutation[column]!];
        for (let previousColumn = 0; previousColumn < column; previousColumn += 1) [lower[column]![previousColumn], lower[pivotRow]![previousColumn]] = [lower[pivotRow]![previousColumn]!, lower[column]![previousColumn]!];
        rowSwaps += 1;
        const after = copy(upper);
        intermediates.push(after);
        determinantStep(steps, 'row-swap', `Swap rows ${column + 1} and ${pivotRow + 1}.`, 'The same permutation is applied to P and to the completed columns of L.', before, after, `R${column + 1} ↔ R${pivotRow + 1}; det(P) changes sign`, { pivotRow: column + 1, targetRow: pivotRow + 1, pivotColumn: column + 1, pivot: upper[column]![column]!, determinantEffect: -1 });
      }

      const pivot = upper[column]![column]!;
      for (let row = column + 1; row < size; row += 1) {
        const factor = upper[row]![column]! / pivot;
        lower[row]![column] = factor;
        if (factor === 0) continue;
        const before = copy(upper);
        for (let currentColumn = column; currentColumn < size; currentColumn += 1) upper[row]![currentColumn] = currentColumn === column ? 0 : upper[row]![currentColumn]! - factor * upper[column]![currentColumn]!;
        const after = copy(upper);
        intermediates.push(after);
        determinantStep(steps, 'row-replacement', `Eliminate U[${row + 1}, ${column + 1}] using pivot row ${column + 1}.`, 'Store the elimination multiplier in L; this factorization step does not introduce a determinant sign change.', before, after, `L${row + 1},${column + 1} = ${factor}; R${row + 1} → R${row + 1} - (${factor})R${column + 1}`, { pivotRow: column + 1, targetRow: row + 1, pivotColumn: column + 1, pivot, factor, determinantEffect: 1 });
      }
    }

    const diagonalProduct = upper.reduce((product, row, index) => product * row[index]!, 1);
    const permutationSign = rowSwaps % 2 === 0 ? 1 : -1;
    const value = singular ? 0 : permutationSign * diagonalProduct;
    const factors: LUFactors = { lower: copy(lower), upper: copy(upper), permutation: copy(permutation), rowSwaps };
    determinantStep(steps, 'lu-factorization', 'Evaluate determinant from P, L, and U', `P·A = L·U, det(L) = 1, det(P) = ${permutationSign}, and the product of U's diagonal is ${diagonalProduct}. Therefore det(A) = ${permutationSign} × ${diagonalProduct} = ${value}.`, input.matrix, upper, `det(A) = det(P) × ∏uᵢᵢ = (${permutationSign})(${diagonalProduct}) = ${value}`, { rowSwaps, permutationSign, diagonalProduct, determinant: value, singular: Number(singular) });
    withNearZeroWarning(value, tolerance, warnings);
    const result = finishResult('lu-decomposition', input.matrix, value, steps, [...intermediates, copy(upper)], warnings, `The LU factors satisfy P·A = L·U. Since L has unit diagonal, det(A) = det(P) × product(diag(U)) = ${permutationSign} × ${diagonalProduct} = ${value}.`, factors);
    return { value: result, solution: result.solution };
  },
};
