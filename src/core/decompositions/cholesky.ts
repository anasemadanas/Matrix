import type { MatrixAlgorithm } from '../algorithms/interfaces/MatrixAlgorithm';
import { MatrixError } from '../matrix/errors/MatrixError';
import { assertDecompositionInput, clone, maxResidual, recordStep, validateDecompositionInput } from './shared';
import type { CholeskyResult, DecompositionInput } from './types';

export const choleskyAlgorithm: MatrixAlgorithm<DecompositionInput, CholeskyResult> = {
  descriptor: { id: 'decomposition.cholesky', name: 'Cholesky decomposition', description: 'Factor a symmetric positive-definite matrix as LLᵀ.', operation: 'decomposition' },
  validate: (input) => [...validateDecompositionInput(input), ...(input.matrix.length !== input.matrix[0]?.length ? ['Cholesky decomposition requires a square matrix.'] : [])],
  execute: (input) => {
    const tolerance = assertDecompositionInput(input); const a = clone(input.matrix); const n = a.length; if (n !== a[0]!.length) throw new MatrixError('Cholesky decomposition requires a square matrix.', 'NOT_SQUARE');
    const lower = Array.from({ length: n }, () => Array.from({ length: n }, () => 0)); const steps: Parameters<typeof recordStep>[0] = []; const intermediates = []; const warnings: string[] = []; let success = true;
    outer: for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) {
      const before = lower.map((row) => [...row]); const symmetryGap = Math.abs(a[i]![j]! - a[j]![i]!);
      if (symmetryGap > tolerance) { warnings.push(`Input is not symmetric: |a${i + 1},${j + 1}−a${j + 1},${i + 1}| = ${symmetryGap}.`); success = false; break outer; }
      const remainder = a[i]![j]! - Array.from({ length: j }, (_, k) => lower[i]![k]! * lower[j]![k]!).reduce((sum, value) => sum + value, 0);
      if (i === j) { if (remainder <= tolerance) { warnings.push(`Matrix is not positive definite at pivot ${i + 1} (residual diagonal ${remainder}).`); success = false; break outer; } lower[i]![j] = Math.sqrt(remainder); }
      else lower[i]![j] = remainder / lower[j]![j]!;
      intermediates.push(lower.map((row) => [...row])); recordStep(steps, i === j ? 'Calculate Cholesky diagonal' : 'Calculate Cholesky entry', i === j ? 'Take the positive square root of the remaining diagonal value.' : 'Divide the remaining entry by the corresponding diagonal factor.', before, lower.map((row) => [...row]), i === j ? `l${i + 1},${i + 1}=√(${remainder})` : `l${i + 1},${j + 1}=(${remainder})/l${j + 1},${j + 1}`, { row: i + 1, column: j + 1 });
    }
    const reconstructed = a.map((_, row) => a[row]!.map((__, column) => Array.from({ length: n }, (_, k) => lower[row]![k]! * lower[column]![k]!).reduce((sum, value) => sum + value, 0))); const residual = maxResidual(reconstructed, a); const scale = a.flat().reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 1); const verified = success && residual <= tolerance * scale;
    if (success && !verified) warnings.push(`Cholesky reconstruction residual ${residual} exceeds tolerance.`);
    const result: CholeskyResult = { kind: 'cholesky', success: verified, original: a, lower, intermediateMatrices: intermediates, solution: { steps }, warnings, explanation: verified ? 'Symmetric positive-definite input was factored and verified as A ≈ LLᵀ.' : 'Cholesky factorization is unavailable for this input.', verified, maxResidual: residual };
    return { value: result, solution: result.solution };
  },
};
