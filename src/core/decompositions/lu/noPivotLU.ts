import type { MatrixAlgorithm } from '../../algorithms/interfaces/MatrixAlgorithm';
import { MatrixError } from '../../matrix/errors/MatrixError';
import type { Matrix } from '../../matrix/types/Matrix';
import { assertDecompositionInput, clone, identity, maxResidual, recordStep, validateDecompositionInput } from '../shared';
import type { DecompositionInput, LUDecompositionResult } from '../types';

export const noPivotLUAlgorithm: MatrixAlgorithm<DecompositionInput, LUDecompositionResult> = {
  descriptor: { id: 'decomposition.lu-no-pivot', name: 'LU without pivoting', description: 'Doolittle factorization when each leading pivot is numerically nonzero.', operation: 'decomposition' },
  validate: (input) => [...validateDecompositionInput(input), ...(input.matrix.length !== input.matrix[0]?.length ? ['LU decomposition requires a square matrix.'] : [])],
  execute: (input) => {
    const tolerance = assertDecompositionInput(input);
    const original = clone(input.matrix);
    if (original.length !== original[0]!.length) throw new MatrixError('LU decomposition requires a square matrix.', 'NOT_SQUARE');
    const size = original.length;
    const lower = identity(size).map((row) => [...row]);
    const upper = Array.from({ length: size }, () => Array.from({ length: size }, () => 0));
    const steps: Parameters<typeof recordStep>[0] = [];
    const intermediates: Matrix[] = [];
    const warnings: string[] = [];
    let success = true;
    for (let pivot = 0; pivot < size; pivot += 1) {
      const before = clone(upper);
      for (let column = pivot; column < size; column += 1) {
        upper[pivot]![column] = original[pivot]![column]! - Array.from({ length: pivot }, (_, index) => lower[pivot]![index]! * upper[index]![column]!).reduce((sum, value) => sum + value, 0);
      }
      if (Math.abs(upper[pivot]![pivot]!) <= tolerance) {
        success = false;
        warnings.push(`Leading pivot U[${pivot + 1},${pivot + 1}] = ${upper[pivot]![pivot]} is at or below tolerance ${tolerance}; unpivoted LU is not supported for this matrix.`);
        recordStep(steps, 'Stop unpivoted LU', warnings.at(-1)!, before, clone(upper), `|u${pivot + 1},${pivot + 1}| ≤ ${tolerance}`, { pivot: upper[pivot]![pivot] });
        break;
      }
      for (let row = pivot + 1; row < size; row += 1) {
        const known = Array.from({ length: pivot }, (_, index) => lower[row]![index]! * upper[index]![pivot]!).reduce((sum, value) => sum + value, 0);
        lower[row]![pivot] = (original[row]![pivot]! - known) / upper[pivot]![pivot]!;
      }
      intermediates.push(clone(upper));
      recordStep(steps, `Calculate LU pivot ${pivot + 1}`, `Calculate row ${pivot + 1} of U and the multipliers below its pivot for L.`, before, clone(upper), `u${pivot + 1},k = a${pivot + 1},k - Σl${pivot + 1},j uⱼ,k; lᵢ,${pivot + 1} = (...) / u${pivot + 1},${pivot + 1}`, { pivot: upper[pivot]![pivot] });
    }
    const permutation = identity(size);
    const product = lower.map((row) => upper[0]!.map((_, column) => row.reduce((sum, value, index) => sum + value * upper[index]![column]!, 0)));
    const residual = maxResidual(product, original);
    const verified = success && residual <= tolerance * original.flat().reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 1);
    if (success && !verified) warnings.push(`LU reconstruction residual ${residual} exceeded tolerance ${tolerance}.`);
    recordStep(steps, 'Verify LU reconstruction', `P·A = L·U reconstruction residual is ${residual}.`, original, product, 'A ≈ L·U', { residual, verified });
    const result: LUDecompositionResult = { kind: 'lu', pivoting: 'none', success: success && verified, original, lower, upper, permutation, rowSwaps: 0, intermediateMatrices: [...intermediates, clone(lower), clone(upper)], solution: { steps }, warnings, explanation: success ? `Doolittle factors were ${verified ? 'verified' : 'not verified'} without row pivoting.` : 'A required leading pivot was numerically zero; use partial pivoting if the matrix permits it.', verified, maxResidual: residual };
    return { value: result, solution: result.solution };
  },
};
