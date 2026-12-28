import type { MatrixAlgorithm } from '../../algorithms/interfaces/MatrixAlgorithm';
import { luDeterminantAlgorithm } from '../../algorithms/determinant/luDeterminantAlgorithm';
import { MatrixError } from '../../matrix/errors/MatrixError';
import { clone, maxResidual, validateDecompositionInput } from '../shared';
import type { DecompositionInput, LUDecompositionResult } from '../types';

export const partialPivotLUAlgorithm: MatrixAlgorithm<DecompositionInput, LUDecompositionResult> = {
  descriptor: { id: 'decomposition.lu-partial-pivot', name: 'LU with partial pivoting', description: 'Reuse the determinant engine factorization P·A = L·U with partial pivoting.', operation: 'decomposition' },
  validate: (input) => [...validateDecompositionInput(input), ...(input.matrix.length !== input.matrix[0]?.length ? ['LU decomposition requires a square matrix.'] : [])],
  execute: (input) => {
    const errors = [...validateDecompositionInput(input)];
    if (input.matrix.length !== input.matrix[0]?.length) errors.push('LU decomposition requires a square matrix.');
    if (errors.length) throw new MatrixError(errors.join(' '), input.matrix.length !== input.matrix[0]?.length ? 'NOT_SQUARE' : 'INVALID_MATRIX');
    const factorization = luDeterminantAlgorithm.execute({ matrix: input.matrix, tolerance: input.tolerance }).value;
    const factors = factorization.factors!;
    const permuted = factors.permutation.map((row) => input.matrix[0]!.map((_, column) => row.reduce((sum, value, index) => sum + value * input.matrix[index]![column]!, 0)));
    const product = factors.lower.map((row) => factors.upper[0]!.map((_, column) => row.reduce((sum, value, index) => sum + value * factors.upper[index]![column]!, 0)));
    const residual = maxResidual(permuted, product);
    const tolerance = input.tolerance ?? 1e-10;
    const scale = permuted.flat().reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 1);
    const verified = residual <= tolerance * scale;
    const warnings = [...factorization.warnings];
    if (!verified) warnings.push(`P·A and L·U differ by residual ${residual}, above tolerance ${tolerance}.`);
    const steps = factorization.solution.steps.map((step, index) => ({ ...step, number: index + 1 }));
    const result: LUDecompositionResult = { kind: 'lu', pivoting: 'partial', success: verified, original: clone(input.matrix), lower: factors.lower, upper: factors.upper, permutation: factors.permutation, rowSwaps: factors.rowSwaps, intermediateMatrices: [...factorization.intermediateMatrices, clone(factors.lower), clone(factors.permutation)], solution: { steps }, warnings, explanation: `Partial pivoting produced P·A = L·U with ${factors.rowSwaps} row swap(s); reconstruction residual is ${residual}.`, verified, maxResidual: residual };
    return { value: result, solution: result.solution };
  },
};
