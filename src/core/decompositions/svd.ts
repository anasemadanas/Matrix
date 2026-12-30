import type { MatrixAlgorithm } from '../algorithms/interfaces/MatrixAlgorithm';
import { assertDecompositionInput, clone, identity, norm, recordStep, validateDecompositionInput, verifyProduct } from './shared';
import type { DecompositionInput, SVDResult } from './types';

export const svdAlgorithm: MatrixAlgorithm<DecompositionInput, SVDResult> = {
  descriptor: { id: 'decomposition.svd-jacobi', name: 'SVD: one-sided Jacobi', description: 'Computes a thin singular value decomposition using cyclic Jacobi column rotations.', operation: 'decomposition' },
  validate: validateDecompositionInput,
  execute: (input) => {
    const tolerance = assertDecompositionInput(input); const a = clone(input.matrix); const m = a.length; const n = a[0]!.length; const k = Math.min(m, n); const scale = a.flat().reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 0); const divisor = scale === 0 ? 1 : scale; const b = a.map((row) => row.map((value) => value / divisor)); const vFull = identity(n); const maxSweeps = input.maxIterations ?? Math.max(30, 8 * n); const steps: Parameters<typeof recordStep>[0] = []; const intermediates = []; let converged = false; let sweeps = 0;
    const recordEachRotation = m * n <= 64;
    for (; sweeps < maxSweeps; sweeps += 1) {
      let changed = false;
      const sweepBefore = recordEachRotation ? undefined : clone(b);
      let rotations = 0;
      for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) {
        const alpha = b.reduce((sum, row) => sum + row[p]! ** 2, 0); const beta = b.reduce((sum, row) => sum + row[q]! ** 2, 0); const gamma = b.reduce((sum, row) => sum + row[p]! * row[q]!, 0);
        if (Math.abs(gamma) <= tolerance * Math.sqrt(alpha * beta)) continue;
        changed = true; rotations += 1; const before = recordEachRotation ? clone(b) : undefined; const tau = (beta - alpha) / (2 * gamma); const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau)); const c = 1 / Math.sqrt(1 + t * t); const s = c * t;
        for (let row = 0; row < m; row += 1) { const bp = b[row]![p]!; const bq = b[row]![q]!; b[row]![p] = c * bp - s * bq; b[row]![q] = s * bp + c * bq; }
        for (let row = 0; row < n; row += 1) { const vp = vFull[row]![p]!; const vq = vFull[row]![q]!; vFull[row]![p] = c * vp - s * vq; vFull[row]![q] = s * vp + c * vq; }
        if (recordEachRotation && before) {
          intermediates.push(clone(b));
          recordStep(steps, 'Jacobi SVD column rotation', `Rotate columns ${p + 1} and ${q + 1} to reduce their inner product.`, before, clone(b), `B ← BJ(p,q); V ← VJ(p,q)`, { columns: `${p + 1},${q + 1}`, sweep: sweeps + 1 }, 'svd-rotation');
        }
      }
      if (!recordEachRotation && changed && sweepBefore) {
        intermediates.push(clone(b));
        recordStep(steps, 'Jacobi SVD sweep', `Completed ${rotations} column rotation(s) in sweep ${sweeps + 1}.`, sweepBefore, clone(b), 'Apply each accepted cyclic Jacobi column rotation to B and V.', { rotations, sweep: sweeps + 1 }, 'svd-sweep');
      }
      input.onProgress?.({ stage: 'Jacobi SVD sweeps', completed: sweeps + 1, total: maxSweeps });
      if (!changed) { converged = true; sweeps += 1; break; }
    }
    const order = Array.from({ length: n }, (_, index) => index).sort((left, right) => norm(b.map((row) => row[right]!)) - norm(b.map((row) => row[left]!))); const normalizedSingularValues = order.slice(0, k).map((column) => norm(b.map((row) => row[column]!))); const singularValues = normalizedSingularValues.map((value) => value * divisor); const sigma = Array.from({ length: k }, (_, row) => Array.from({ length: k }, (_, column) => Number(row === column) * singularValues[row]!));
    const v = vFull.map((row) => order.slice(0, k).map((column) => row[column]!)); const uColumns: number[][] = [];
    for (let i = 0; i < k; i += 1) {
      const singular = normalizedSingularValues[i]!;
      let column = singular > tolerance ? b.map((row) => row[order[i]!]! / singular) : Array.from({ length: m }, (_, row) => Number(row === i % m));
      const orthogonalize = (candidate: number[]) => { let remaining = [...candidate]; for (const prior of uColumns) { const projection = prior.reduce((sum, value, row) => sum + value * remaining[row]!, 0); remaining = remaining.map((value, row) => value - projection * prior[row]!); } return remaining; };
      column = orthogonalize(column);
      if (norm(column) <= tolerance) {
        for (let basisIndex = 0; basisIndex < m; basisIndex += 1) { const candidate = orthogonalize(Array.from({ length: m }, (_, row) => Number(row === basisIndex))); if (norm(candidate) > tolerance) { column = candidate; break; } }
      }
      const length = norm(column); if (length > tolerance) column = column.map((value) => value / length); uColumns.push(column);
    }
    const u = Array.from({ length: m }, (_, row) => uColumns.map((column) => column[row]!)); let verifiedResult: { verified: boolean; residual: number };
    try { verifiedResult = verifyProduct(u, multiplyDiagonal(sigma, v), a, tolerance); } catch { verifiedResult = { verified: false, residual: Number.POSITIVE_INFINITY }; }
    const warnings = []; if (!converged) warnings.push(`Jacobi iteration did not converge in ${maxSweeps} sweeps.`); if (!verifiedResult.verified) warnings.push(`SVD reconstruction residual ${verifiedResult.residual} exceeds tolerance or overflowed.`);
    const rank = singularValues.filter((value) => value > tolerance * Math.max(1, singularValues[0] ?? 1)).length; const verified = converged && verifiedResult.verified;
    const result: SVDResult = { kind: 'svd', success: verified, original: a, u, sigma, v, singularValues, rank, converged, sweeps, intermediateMatrices: intermediates, solution: { steps }, warnings, explanation: `One-sided Jacobi SVD ${converged ? 'converged' : 'did not converge'} after ${sweeps} sweep(s); A ≈ UΣVᵀ.`, verified, maxResidual: verifiedResult.residual };
    return { value: result, solution: result.solution };
  },
};

function multiplyDiagonal(sigma: number[][], v: number[][]): number[][] { return sigma.map((row) => Array.from({ length: v.length }, (_, column) => row.reduce((sum, value, index) => sum + value * v[column]![index]!, 0))); }

export function lowRankApproximation(result: SVDResult, rank: number): { matrix: number[][]; rank: number; residual: number } {
  if (!result.success) throw new Error('Low-rank approximation requires a converged, verified SVD result.');
  if (!Number.isInteger(rank) || rank < 0 || rank > result.singularValues.length) throw new RangeError(`Rank must be an integer from 0 to ${result.singularValues.length}.`);
  const m = result.u.length; const n = result.v.length; const matrix = Array.from({ length: m }, (_, row) => Array.from({ length: n }, (_, column) => Array.from({ length: rank }, (_, i) => result.u[row]![i]! * result.singularValues[i]! * result.v[column]![i]!).reduce((sum, value) => sum + value, 0)));
  const residual = Math.sqrt(matrix.reduce((sum, row, i) => sum + row.reduce((rowSum, value, j) => rowSum + (value - result.original[i]![j]!) ** 2, 0), 0)); return { matrix, rank, residual };
}
