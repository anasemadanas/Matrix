import type { Matrix } from '../../matrix/types/Matrix';
import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import { addStep, addVerificationStep, assertInverseInput, copy, isFiniteMatrix, makeInverseResult, singularResult, validateInverseInput } from './shared';
import { verifyInverse } from './verifyInverse';
import type { InverseInput, InverseResult } from './types';

export const gaussJordanInverseAlgorithm: MatrixAlgorithm<InverseInput, InverseResult> = {
  descriptor: { id: 'inverse.gauss-jordan', name: 'Gauss-Jordan inverse', description: 'Reduce the augmented matrix [A | I] to [I | A⁻¹] using partial pivoting.', operation: 'inverse' },
  validate: validateInverseInput,
  execute: (input) => {
    const tolerance = assertInverseInput(input);
    const size = input.matrix.length;
    const augmented = input.matrix.map((row, rowIndex) => [...row, ...Array.from({ length: size }, (_, columnIndex) => Number(rowIndex === columnIndex))]);
    const steps: Parameters<typeof addStep>[0] = [];
    const intermediates: Matrix[] = [copy(augmented)];
    const snapshot = () => copy(augmented);
    const record = (type: Parameters<typeof addStep>[1], operation: string, explanation: string, before: Matrix, notation: string, metadata: Parameters<typeof addStep>[7]) => {
      const after = snapshot();
      intermediates.push(after);
      addStep(steps, type, operation, explanation, before, after, notation, metadata);
    };

    for (let column = 0; column < size; column += 1) {
      let pivotRow = column;
      for (let candidateRow = column + 1; candidateRow < size; candidateRow += 1) {
        if (Math.abs(augmented[candidateRow]![column]!) > Math.abs(augmented[pivotRow]![column]!)) pivotRow = candidateRow;
      }
      const pivotCandidate = augmented[pivotRow]![column]!;
      if (Math.abs(pivotCandidate) <= tolerance) {
        const current = snapshot();
        const warnings = [`No pivot larger than tolerance ${tolerance} exists in column ${column + 1}; the matrix is singular or numerically near-singular.`];
        addStep(steps, 'singularity-check', 'Stop: no stable pivot is available', warnings[0]!, current, current, `|pivot| = ${Math.abs(pivotCandidate)} ≤ ${tolerance}`, { pivotColumn: column + 1, pivot: pivotCandidate, tolerance });
        const result = singularResult('gauss-jordan', input, steps, intermediates, warnings, 'The augmented system could not produce an identity left block with pivots above the configured tolerance.');
        return { value: result, solution: result.solution };
      }
      if (pivotRow !== column) {
        const before = snapshot();
        [augmented[pivotRow], augmented[column]] = [augmented[column]!, augmented[pivotRow]!];
        record('inverse-row-swap', `Swap augmented rows ${column + 1} and ${pivotRow + 1}.`, 'Partial pivoting moves the largest available pivot magnitude into the diagonal position.', before, `R${column + 1} ↔ R${pivotRow + 1}`, { pivotRow: column + 1, targetRow: pivotRow + 1, pivotColumn: column + 1, pivot: augmented[column]![column]! });
      }

      const pivot = augmented[column]![column]!;
      const pivotSnapshot = snapshot();
      addStep(steps, 'pivot-selection', `Select pivot in column ${column + 1}.`, `Partial pivoting selected ${pivot} in row ${column + 1}; its magnitude exceeds tolerance ${tolerance}.`, pivotSnapshot, pivotSnapshot, `pivot(${column + 1}, ${column + 1}) = ${pivot}`, { pivotRow: column + 1, pivotColumn: column + 1, pivot, tolerance });
      if (pivot !== 1) {
        const before = snapshot();
        for (let currentColumn = 0; currentColumn < size * 2; currentColumn += 1) augmented[column]![currentColumn] = augmented[column]![currentColumn]! / pivot;
        augmented[column]![column] = 1;
        record('inverse-row-scale', `Normalize pivot row ${column + 1}.`, 'Scale the entire augmented row so its pivot becomes one.', before, `R${column + 1} → (1/${pivot})R${column + 1}`, { pivotRow: column + 1, pivotColumn: column + 1, pivot, multiplier: 1 / pivot });
      }

      for (let targetRow = 0; targetRow < size; targetRow += 1) {
        if (targetRow === column) continue;
        const entry = augmented[targetRow]![column]!;
        if (entry === 0) continue;
        const before = snapshot();
        for (let currentColumn = 0; currentColumn < size * 2; currentColumn += 1) augmented[targetRow]![currentColumn] = augmented[targetRow]![currentColumn]! - entry * augmented[column]![currentColumn]!;
        augmented[targetRow]![column] = 0;
        record('inverse-row-replacement', `Eliminate the pivot-column entry in row ${targetRow + 1}.`, 'Use the normalized pivot row to clear this entry both above and below the pivot.', before, `R${targetRow + 1} → R${targetRow + 1} - (${entry})R${column + 1}`, { pivotRow: column + 1, targetRow: targetRow + 1, pivotColumn: column + 1, pivot, factor: entry });
      }
    }

    const inverse = augmented.map((row) => row.slice(size));
    const finalAugmented = snapshot();
    if (!isFiniteMatrix(inverse)) {
      const warnings = ['Row operations overflowed the finite number range; no inverse is returned.'];
      const result = singularResult('gauss-jordan', input, steps, intermediates, warnings, 'The inverse entries exceeded the finite JavaScript number range. Rescale the matrix before retrying.');
      return { value: result, solution: result.solution };
    }
    addStep(steps, 'inverse-extraction', 'Extract the inverse block', 'The left block is the identity, so the right block is A⁻¹.', finalAugmented, inverse, '[I | A⁻¹] → A⁻¹', { size });
    intermediates.push(copy(inverse));
    const verification = verifyInverse(input.matrix, inverse, tolerance);
    const warnings: string[] = [];
    if (!verification.leftMatchesIdentity || !verification.rightMatchesIdentity) warnings.push('The computed inverse did not satisfy both identity checks within the configured tolerance.');
    addVerificationStep(steps, inverse, verification, tolerance);
    const result = makeInverseResult('gauss-jordan', input.matrix, inverse, steps, intermediates, warnings, `Gauss-Jordan row operations reduced [A | I] to [I | A⁻¹]. Both multiplication orders were independently checked.`, verification);
    return { value: result, solution: result.solution };
  },
};
