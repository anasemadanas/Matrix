import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import type { Matrix } from '../../matrix/types/Matrix';
import { assertDeterminantInput, copy, determinantStep, finishResult, validateDeterminantInput, withNearZeroWarning } from './shared';
import type { DeterminantInput, DeterminantResult } from './types';

export const rowReductionDeterminantAlgorithm: MatrixAlgorithm<DeterminantInput, DeterminantResult> = {
  descriptor: { id: 'determinant.row-reduction', name: 'Gaussian elimination', description: 'Compute the determinant from pivot products while tracking row-swap signs.', operation: 'determinant' },
  validate: validateDeterminantInput,
  execute: (input) => {
    const tolerance = assertDeterminantInput(input);
    const matrix = input.matrix.map((row) => [...row]);
    const original = copy(input.matrix);
    const steps: Parameters<typeof determinantStep>[0] = [];
    const intermediates: Matrix[] = [];
    const warnings: string[] = [];
    let sign = 1;
    let singular = false;

    for (let column = 0; column < matrix.length; column += 1) {
      let pivotRow = column;
      for (let row = column + 1; row < matrix.length; row += 1) {
        if (Math.abs(matrix[row]![column]!) > Math.abs(matrix[pivotRow]![column]!)) pivotRow = row;
      }
      const candidate = matrix[pivotRow]![column]!;
      if (Math.abs(candidate) <= tolerance) {
        singular = true;
        if (candidate !== 0) warnings.push(`Pivot candidate ${candidate} in column ${column + 1} is within tolerance ${tolerance}; it was treated as zero.`);
        break;
      }
      if (pivotRow !== column) {
        const before = copy(matrix);
        [matrix[column], matrix[pivotRow]] = [matrix[pivotRow]!, matrix[column]!];
        sign *= -1;
        const after = copy(matrix);
        intermediates.push(after);
        determinantStep(steps, 'row-swap', `Swap rows ${column + 1} and ${pivotRow + 1}.`, 'A row swap changes the determinant sign.', before, after, `R${column + 1} ↔ R${pivotRow + 1}; det factor = −1`, { pivotRow: column + 1, targetRow: pivotRow + 1, pivotColumn: column + 1, pivot: matrix[column]![column]!, determinantEffect: -1 });
      }
      const pivot = matrix[column]![column]!;
      for (let row = column + 1; row < matrix.length; row += 1) {
        const entry = matrix[row]![column]!;
        if (entry === 0) continue;
        const factor = entry / pivot;
        const before = copy(matrix);
        for (let currentColumn = column; currentColumn < matrix.length; currentColumn += 1) matrix[row]![currentColumn] = currentColumn === column ? 0 : matrix[row]![currentColumn]! - factor * matrix[column]![currentColumn]!;
        const after = copy(matrix);
        intermediates.push(after);
        determinantStep(steps, 'row-replacement', `Replace row ${row + 1} using row ${column + 1}.`, 'Row replacement preserves the determinant; the pivot product is retained for the final calculation.', before, after, `R${row + 1} → R${row + 1} - (${factor})R${column + 1}; det factor = 1`, { pivotRow: column + 1, targetRow: row + 1, pivotColumn: column + 1, pivot, factor, determinantEffect: 1 });
      }
    }

    const diagonalProduct = singular ? 0 : matrix.reduce((product, row, index) => product * row[index]!, 1);
    const value = sign * diagonalProduct;
    determinantStep(steps, 'determinant-product', 'Multiply pivots and apply swap sign', `There were ${sign < 0 ? 'an odd' : 'an even'} number of row swaps. det(A) = (${sign}) × (${diagonalProduct}) = ${value}.`, original, matrix, `det(A) = (-1)^s ∏uᵢᵢ = ${value}`, { rowSwapSign: sign, diagonalProduct, determinant: value, singular: Number(singular) });
    withNearZeroWarning(value, tolerance, warnings);
    const result = finishResult('row-reduction', original, value, steps, intermediates, warnings, `The determinant is ${value}: the upper triangular pivot product is ${diagonalProduct}, multiplied by ${sign}, the sign contributed by row swaps.`);
    return { value: result, solution: result.solution };
  },
};
