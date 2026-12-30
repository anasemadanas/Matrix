import type { Matrix } from '../../matrix/types/Matrix';
import { transposeMatrix } from '../../matrix/operations/transpose';
import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import { cofactorExpansionAlgorithm } from '../determinant/cofactorExpansionAlgorithm';
import { addStep, addVerificationStep, assertInverseInput, copy, isFiniteMatrix, makeInverseResult, singularResult, validateInverseInput } from './shared';
import { verifyInverse } from './verifyInverse';
import type { InverseInput, InverseResult } from './types';

function minorOf(matrix: Matrix, removedRow: number, removedColumn: number): Matrix {
  return matrix.filter((_, row) => row !== removedRow).map((row) => row.filter((_, column) => column !== removedColumn));
}

export const adjugateInverseAlgorithm: MatrixAlgorithm<InverseInput, InverseResult> = {
  descriptor: { id: 'inverse.adjugate', name: 'Adjugate inverse', description: 'Compute A⁻¹ = adj(A) / det(A) using determinant and cofactor expansion.', operation: 'inverse' },
  validate: validateInverseInput,
  execute: (input) => {
    const tolerance = assertInverseInput(input);
    const determinantResult = cofactorExpansionAlgorithm.execute({ matrix: input.matrix, tolerance }).value;
    const steps: Parameters<typeof addStep>[0] = [];
    const intermediates: Matrix[] = [...determinantResult.intermediateMatrices.map(copy)];
    for (const step of determinantResult.solution.steps) steps.push({ ...step, number: steps.length + 1, explanation: `Determinant calculation: ${step.explanation}` });
    const determinant = determinantResult.value;
    const warnings = [...determinantResult.warnings];
    if (!Number.isFinite(determinant) || Math.abs(determinant) <= tolerance) {
      const reason = determinant === 0 ? 'The determinant is zero, so the matrix is singular.' : `The determinant magnitude ${Math.abs(determinant)} is not greater than tolerance ${tolerance}; the matrix is numerically near-singular.`;
      warnings.push(reason);
      const result = singularResult('adjugate', input, steps, intermediates, warnings, `${reason} The adjugate formula cannot provide a stable inverse.`);
      return { value: result, solution: result.solution };
    }

    const size = input.matrix.length;
    const cofactors: number[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => 0));
    if (size === 1) {
      cofactors[0]![0] = 1;
      const singleton: Matrix = [[1]];
      intermediates.push(singleton);
      addStep(steps, 'inverse-cofactor', 'Use the 1×1 cofactor convention', 'The determinant of the empty minor is defined as 1, so the adjugate of a 1×1 matrix is [1].', input.matrix, singleton, 'C₁₁ = 1', { row: 1, column: 1, sign: 1, minorDeterminant: 1, cofactor: 1 });
    } else {
      for (let row = 0; row < size; row += 1) {
        for (let column = 0; column < size; column += 1) {
          const minor = minorOf(input.matrix, row, column);
          const minorResult = cofactorExpansionAlgorithm.execute({ matrix: minor, tolerance, expansion: 'auto' }).value;
          for (const step of minorResult.solution.steps) steps.push({ ...step, number: steps.length + 1, explanation: `Minor M${row + 1},${column + 1}: ${step.explanation}` });
          const sign = (row + column) % 2 === 0 ? 1 : -1;
          const cofactor = sign * minorResult.value;
          cofactors[row]![column] = cofactor;
          intermediates.push(copy(minor), ...minorResult.intermediateMatrices.map(copy));
          addStep(steps, 'inverse-cofactor', `Calculate cofactor C${row + 1},${column + 1}.`, `Minor determinant = ${minorResult.value}; checkerboard sign = ${sign}; cofactor = ${cofactor}.`, input.matrix, minor, `C${row + 1},${column + 1} = (-1)^(${row + 1}+${column + 1}) det(M${row + 1},${column + 1}) = ${cofactor}`, { row: row + 1, column: column + 1, sign, minorDeterminant: minorResult.value, cofactor });
        }
      }
    }

    const cofactorMatrix: Matrix = cofactors;
    const adjugate = transposeMatrix(cofactorMatrix);
    intermediates.push(copy(cofactorMatrix), copy(adjugate));
    addStep(steps, 'inverse-cofactor', 'Transpose the cofactor matrix', 'The adjugate is the transpose of the cofactor matrix.', cofactorMatrix, adjugate, 'adj(A) = Cᵀ', { size });
    const inverse = adjugate.map((row) => row.map((value) => value / determinant));
    if (!isFiniteMatrix(inverse)) {
      const warning = 'Adjugate division overflowed the finite number range; no inverse is returned.';
      const result = singularResult('adjugate', input, steps, intermediates, [...warnings, warning], 'The inverse entries exceeded the finite JavaScript number range. Rescale the matrix before retrying.');
      return { value: result, solution: result.solution };
    }
    intermediates.push(copy(inverse));
    addStep(steps, 'inverse-extraction', 'Divide the adjugate by the determinant', `Divide every adjugate entry by det(A) = ${determinant}.`, adjugate, inverse, `A⁻¹ = adj(A) / ${determinant}`, { determinant });
    const verification = verifyInverse(input.matrix, inverse, tolerance);
    if (!verification.leftMatchesIdentity || !verification.rightMatchesIdentity) warnings.push('The computed inverse did not satisfy both identity checks within the configured tolerance.');
    addVerificationStep(steps, inverse, verification, tolerance);
    const result = makeInverseResult('adjugate', input.matrix, inverse, steps, intermediates, warnings, `A⁻¹ = adj(A) / det(A) = adj(A) / ${determinant}. Cofactors were calculated from their minors and the adjugate is Cᵀ.`, verification);
    return { value: result, solution: result.solution };
  },
};
