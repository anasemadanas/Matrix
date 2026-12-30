import type { MatrixAlgorithm } from '../algorithms/interfaces/MatrixAlgorithm';
import { rrefAlgorithm } from '../algorithms/row-reduction/rrefAlgorithm';
import { assertDecompositionInput, clone, norm, validateDecompositionInput } from './shared';
import { svdAlgorithm } from './svd';
import type { DecompositionInput } from './types';
import type { Matrix } from '../matrix/types/Matrix';

export interface MatrixAnalysisResult { readonly kind: 'analysis'; readonly operation: string; readonly original: Matrix; readonly matrix?: Matrix; readonly rank?: number; readonly pivotColumns?: readonly number[]; readonly freeColumns?: readonly number[]; readonly basis?: Matrix; readonly values?: Readonly<Record<string, number | boolean>>; readonly explanation: string; }

function result(operation: string, original: Matrix, fields: Partial<MatrixAnalysisResult>): MatrixAnalysisResult { return { kind: 'analysis', operation, original: clone(original), explanation: operation, ...fields }; }

export const rankAlgorithm: MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult> = {
  descriptor: { id: 'analysis.rank', name: 'Matrix rank', description: 'Find rank using RREF pivot columns.', operation: 'analysis' }, validate: validateDecompositionInput,
  execute: (input) => { const reduced = rrefAlgorithm.execute({ matrix: input.matrix, tolerance: input.tolerance }).value; const value = result('Rank', input.matrix, { matrix: reduced.matrix, rank: reduced.rank, pivotColumns: reduced.pivotColumns, explanation: `RREF has ${reduced.rank} pivot column(s); rank(A) = ${reduced.rank}.` }); return { value, solution: reduced.solution }; },
};

export const nullSpaceAlgorithm: MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult> = {
  descriptor: { id: 'analysis.null-space', name: 'Null space', description: 'Parameterize Ax=0 from RREF free columns.', operation: 'analysis' }, validate: validateDecompositionInput,
  execute: (input) => { const reduced = rrefAlgorithm.execute({ matrix: input.matrix, tolerance: input.tolerance }).value; const n = input.matrix[0]!.length; const free = Array.from({ length: n }, (_, i) => i).filter((i) => !reduced.pivotColumns.includes(i)); const basis = free.map((freeColumn) => Array.from({ length: n }, (_, row) => row === freeColumn ? 1 : reduced.pivotColumns.includes(row) ? -reduced.matrix[reduced.pivotColumns.indexOf(row)]![freeColumn]! : 0)); const parameterization = free.map((_, index) => `t${index + 1}v${index + 1}`).join(' + '); const value = result('Null space', input.matrix, { matrix: reduced.matrix, rank: reduced.rank, pivotColumns: reduced.pivotColumns, freeColumns: free, basis: basis.length ? basis[0]!.map((_, row) => basis.map((vector) => vector[row]!)) : Array.from({ length: n }, () => []), explanation: free.length ? `Free variables are columns ${free.map((i) => i + 1).join(', ')}; x = ${parameterization}, where the displayed basis columns are the parameter vectors.` : 'There are no free variables; the null space contains only the zero vector.' }); return { value, solution: reduced.solution }; },
};

export const columnSpaceAlgorithm: MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult> = {
  descriptor: { id: 'analysis.column-space', name: 'Column space', description: 'Select original columns at RREF pivot positions.', operation: 'analysis' }, validate: validateDecompositionInput,
  execute: (input) => { const reduced = rrefAlgorithm.execute({ matrix: input.matrix, tolerance: input.tolerance }).value; const basis = input.matrix.map((row) => reduced.pivotColumns.map((column) => row[column]!)); const value = result('Column space', input.matrix, { matrix: reduced.matrix, rank: reduced.rank, pivotColumns: reduced.pivotColumns, basis, explanation: `The basis uses original columns ${reduced.pivotColumns.map((i) => i + 1).join(', ') || '(none)'}.` }); return { value, solution: reduced.solution }; },
};

export const rowSpaceAlgorithm: MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult> = {
  descriptor: { id: 'analysis.row-space', name: 'Row space', description: 'Use nonzero rows of an echelon form as a row-space basis.', operation: 'analysis' }, validate: validateDecompositionInput,
  execute: (input) => { const reduced = rrefAlgorithm.execute({ matrix: input.matrix, tolerance: input.tolerance }).value; const basis = reduced.matrix.slice(0, reduced.rank); const value = result('Row space', input.matrix, { matrix: reduced.matrix, rank: reduced.rank, pivotColumns: reduced.pivotColumns, basis, explanation: `The ${basis.length} nonzero RREF rows form a row-space basis.` }); return { value, solution: reduced.solution }; },
};

export const normsAlgorithm: MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult> = {
  descriptor: { id: 'analysis.norms', name: 'Matrix norms', description: 'Calculate Frobenius, one, infinity, and spectral norms.', operation: 'analysis' }, validate: validateDecompositionInput,
  execute: (input) => { const a = input.matrix; const one = a[0]!.reduce((maximum, _, column) => Math.max(maximum, a.reduce((sum, row) => sum + Math.abs(row[column]!), 0)), 0); const infinity = a.reduce((maximum, row) => Math.max(maximum, row.reduce((sum, value) => sum + Math.abs(value), 0)), 0); const frobenius = norm(a.flat()); const svd = svdAlgorithm.execute(input).value; const values = { frobenius, one, infinity, spectral: svd.singularValues[0] ?? 0, spectralSupported: svd.success }; return { value: result('Matrix norms', a, { values, explanation: `Frobenius, one, and infinity norms are direct calculations; spectral norm is ${svd.success ? 'the largest singular value' : 'an unverified SVD approximation'}.` }), solution: svd.solution }; },
};

export const matrixStructureAlgorithm: MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult> = {
  descriptor: { id: 'analysis.structure', name: 'Orthogonality and independence', description: 'Check column orthogonality and column linear independence.', operation: 'analysis' }, validate: validateDecompositionInput,
  execute: (input) => { const tolerance = assertDecompositionInput(input); const columns = input.matrix[0]!.map((_, col) => input.matrix.map((row) => row[col]!)); const orthogonal = columns.every((left, i) => columns.every((right, j) => i === j || Math.abs(left.reduce((sum, value, k) => sum + value * right[k]!, 0)) <= tolerance * norm(left) * norm(right))); const reduced = rrefAlgorithm.execute(input).value; const values = { orthogonal, linearlyIndependent: reduced.rank === columns.length }; return { value: result('Orthogonality and independence', input.matrix, { matrix: reduced.matrix, rank: reduced.rank, pivotColumns: reduced.pivotColumns, values, explanation: `Column vectors are ${orthogonal ? '' : 'not '}pairwise orthogonal; they are ${values.linearlyIndependent ? '' : 'not '}linearly independent.` }), solution: reduced.solution }; },
};

export const conditionNumberAlgorithm: MatrixAlgorithm<DecompositionInput, MatrixAnalysisResult> = {
  descriptor: { id: 'analysis.condition-number', name: 'Condition number', description: 'Estimate the spectral condition number from singular values.', operation: 'analysis' }, validate: validateDecompositionInput,
  execute: (input) => { const svd = svdAlgorithm.execute(input).value; const maximum = svd.singularValues[0] ?? 0; const minimum = svd.singularValues.at(-1) ?? 0; const condition = !svd.success || minimum <= (input.tolerance ?? 1e-10) * Math.max(1, maximum) ? Number.POSITIVE_INFINITY : maximum / minimum; return { value: result('Condition number', input.matrix, { values: { condition, supported: svd.success }, explanation: `The spectral condition estimate is σmax/σmin = ${condition}; a nonconverged SVD or tolerance-rank-deficient matrix reports infinity.` }), solution: svd.solution }; },
};

export const matrixAnalysisAlgorithms = [rankAlgorithm, nullSpaceAlgorithm, columnSpaceAlgorithm, rowSpaceAlgorithm, normsAlgorithm, matrixStructureAlgorithm, conditionNumberAlgorithm] as const;
