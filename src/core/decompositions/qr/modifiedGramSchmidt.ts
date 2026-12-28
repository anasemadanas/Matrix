import type { MatrixAlgorithm } from '../../algorithms/interfaces/MatrixAlgorithm';
import { assertDecompositionInput, clone, dot, matrixToColumns, norm, recordStep, validateDecompositionInput, columnsToMatrix, verifyProduct } from '../shared';
import type { DecompositionInput, QRDecompositionResult } from '../types';

export const modifiedGramSchmidtAlgorithm: MatrixAlgorithm<DecompositionInput, QRDecompositionResult> = {
  descriptor: { id: 'decomposition.qr-mgs', name: 'QR: Modified Gram-Schmidt', description: 'Orthonormalizes the columns with modified Gram-Schmidt.', operation: 'decomposition' },
  validate: validateDecompositionInput,
  execute: (input) => {
    const tolerance = assertDecompositionInput(input); const a = clone(input.matrix); const m = a.length; const n = a[0]!.length; const k = Math.min(m, n);
    const columns = matrixToColumns(a); const q: number[][] = []; const r = Array.from({ length: k }, () => Array.from({ length: n }, () => 0)); const steps: Parameters<typeof recordStep>[0] = []; const intermediates = [];
    let rank = 0;
    for (let j = 0; j < n; j += 1) {
      const v = [...columns[j]!];
      for (let i = 0; i < Math.min(j, k); i += 1) { const coefficient = dot(q[i]!, v); r[i]![j] = coefficient; for (let row = 0; row < m; row += 1) v[row] -= coefficient * q[i]![row]!; }
      if (j < k) {
        const length = norm(v); r[j]![j] = length;
        if (length > tolerance) { q.push(v.map((value) => value / length)); rank += 1; }
        else { const candidate = Array.from({ length: m }, (_, row) => Number(row === j % m)); for (const existing of q) { const c = dot(existing, candidate); for (let row = 0; row < m; row += 1) candidate[row] -= c * existing[row]!; } const candidateNorm = norm(candidate); q.push(candidateNorm > tolerance ? candidate.map((value) => value / candidateNorm) : Array.from({ length: m }, (_, row) => Number(row === j % m))); }
      }
      const after = columnsToMatrix(q, m); intermediates.push(after); recordStep(steps, 'Orthogonalize column', `Remove projections onto preceding Q columns; normalize when the residual is nonzero.`, a, after, `v${j + 1} = a${j + 1} − Σ(qᵢᵀa${j + 1})qᵢ`, { column: j + 1 });
    }
    const qMatrix = columnsToMatrix(q.slice(0, k), m); const verified = verifyProduct(qMatrix, r, a, tolerance); const warnings = verified.verified ? [] : [`QR reconstruction residual ${verified.residual} exceeds tolerance.`];
    const result: QRDecompositionResult = { kind: 'qr', method: 'modified-gram-schmidt', success: verified.verified, original: a, q: qMatrix, r, rank, intermediateMatrices: intermediates, solution: { steps }, warnings, explanation: `Modified Gram-Schmidt produced Q (${m}×${k}) and R (${k}×${n}); A ≈ QR.`, verified: verified.verified, maxResidual: verified.residual };
    return { value: result, solution: result.solution };
  },
};
