import type { MatrixAlgorithm } from '../../algorithms/interfaces/MatrixAlgorithm';
import { assertDecompositionInput, clone, identity, norm, recordStep, validateDecompositionInput, verifyProduct } from '../shared';
import type { DecompositionInput, QRDecompositionResult } from '../types';

export const householderQRAlgorithm: MatrixAlgorithm<DecompositionInput, QRDecompositionResult> = {
  descriptor: { id: 'decomposition.qr-householder', name: 'QR: Householder', description: 'Uses stable Householder reflectors for QR factorization.', operation: 'decomposition' },
  validate: validateDecompositionInput,
  execute: (input) => {
    const tolerance = assertDecompositionInput(input); const a = clone(input.matrix); const m = a.length; const n = a[0]!.length; const r = clone(a); let q = identity(m); const steps: Parameters<typeof recordStep>[0] = []; const intermediates = []; let rank = 0;
    for (let column = 0; column < Math.min(m, n); column += 1) {
      const x = Array.from({ length: m - column }, (_, index) => r[column + index]![column]!); const length = norm(x); if (length <= tolerance) continue; rank += 1;
      const v = [...x]; v[0] += (x[0]! >= 0 ? 1 : -1) * length; const vLength = norm(v); if (vLength <= tolerance) continue; for (let i = 0; i < v.length; i += 1) v[i] /= vLength;
      const before = clone(r);
      for (let j = column; j < n; j += 1) { const projection = 2 * v.reduce((sum, value, index) => sum + value * r[column + index]![j]!, 0); for (let i = 0; i < v.length; i += 1) r[column + i]![j] -= projection * v[i]!; }
      for (let i = 0; i < m; i += 1) { const projection = 2 * v.reduce((sum, value, index) => sum + value * q[i]![column + index]!, 0); for (let j = 0; j < v.length; j += 1) q[i]![column + j] -= projection * v[j]!; }
      intermediates.push(clone(r)); recordStep(steps, 'Apply Householder reflector', `Reflect the trailing column segment to eliminate entries below pivot ${column + 1}.`, before, clone(r), `H = I − 2vvᵀ; R ← HR; Q ← QH`, { pivotColumn: column + 1 });
    }
    const product = q.map((row) => row.slice(0, m)); const verified = verifyProduct(product, r, a, tolerance); const warnings = verified.verified ? [] : [`QR reconstruction residual ${verified.residual} exceeds tolerance.`];
    const result: QRDecompositionResult = { kind: 'qr', method: 'householder', success: verified.verified, original: a, q: product, r, rank, intermediateMatrices: intermediates, solution: { steps }, warnings, explanation: `Householder reflectors produced full Q (${m}×${m}) and R (${m}×${n}); A ≈ QR.`, verified: verified.verified, maxResidual: verified.residual };
    return { value: result, solution: result.solution };
  },
};
