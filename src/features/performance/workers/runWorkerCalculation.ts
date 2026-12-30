import { decompositionRegistry } from '../../../core/decompositions/registry';
import type { SVDResult } from '../../../core/decompositions/types';
import { formatRational, parseRational } from '../../../core/exact/rational';
import { solveExactSystem, type ExactSystemResult } from '../../../core/exact/linearAlgebra';
import { formatSymbolic, parseSymbolicExpression, symbolicRestrictions } from '../../../core/symbolic/expressions';
import type { ExactSystemWire, WorkerCalculationMessage, WorkerCalculationRequest } from './protocol';

export type WorkerCalculationResult = SVDResult | ExactSystemWire | { readonly expression: string; readonly restrictions: readonly string[] };
export type WorkerProgress = Extract<WorkerCalculationMessage, { type: 'progress' }>;

function validateSvdRequest(matrix: readonly (readonly number[])[], maxIterations?: number): void {
  const columns = matrix[0]?.length ?? 0;
  if (!matrix.length || !columns || matrix.length > 32 || columns > 32 || matrix.some((row) => row.length !== columns || row.some((value) => !Number.isFinite(value)))) throw new RangeError('Worker SVD is limited to finite rectangular matrices up to 32 × 32.');
  if (maxIterations !== undefined && (!Number.isInteger(maxIterations) || maxIterations < 1 || maxIterations > 256)) throw new RangeError('SVD iteration limit must be between 1 and 256.');
}

function toExactWire(result: ExactSystemResult): ExactSystemWire {
  return {
    classification: result.classification, rank: result.rank, pivotColumns: result.pivotColumns, freeColumns: result.freeColumns,
    particular: result.particular?.map(formatRational), basis: result.basis.map((vector) => vector.map(formatRational)), method: result.method,
    methodAvailable: result.methodAvailable, methodMessage: result.methodMessage, verification: result.verification,
    contradiction: result.contradiction ? { row: result.contradiction.row, value: formatRational(result.contradiction.value) } : undefined,
    steps: result.steps.map((step) => ({ notation: step.notation, explanation: step.explanation, matrix: step.matrix.map((row) => row.map(formatRational)) })),
  };
}

export function runWorkerCalculation(request: Extract<WorkerCalculationRequest, { operation: 'svd' }>, reportProgress?: (message: WorkerProgress) => void): SVDResult;
export function runWorkerCalculation(request: Extract<WorkerCalculationRequest, { operation: 'exact-system' }>, reportProgress?: (message: WorkerProgress) => void): ExactSystemWire;
export function runWorkerCalculation(request: Extract<WorkerCalculationRequest, { operation: 'symbolic-expression' }>, reportProgress?: (message: WorkerProgress) => void): { readonly expression: string; readonly restrictions: readonly string[] };
export function runWorkerCalculation(request: WorkerCalculationRequest, reportProgress?: (message: WorkerProgress) => void): WorkerCalculationResult;
export function runWorkerCalculation(request: WorkerCalculationRequest, reportProgress?: (message: WorkerProgress) => void): WorkerCalculationResult {
  if (!request.requestId || request.requestId.length > 100) throw new TypeError('Worker request identifier is invalid.');
  if (request.operation === 'svd') {
    validateSvdRequest(request.matrix, request.maxIterations);
    const algorithm = decompositionRegistry.get('decomposition.svd-jacobi');
    if (!algorithm) throw new Error('SVD algorithm is unavailable.');
    return algorithm.execute({ matrix: request.matrix, tolerance: request.tolerance, maxIterations: request.maxIterations, onProgress: (progress) => reportProgress?.({ requestId: request.requestId, type: 'progress', ...progress }) }).value as SVDResult;
  }
  if (request.operation === 'exact-system') {
    if (request.coefficients.length > 12 || request.constants.length > 12 || request.coefficients.some((row) => row.length > 23 || row.length !== request.coefficients[0]?.length)) throw new RangeError('Exact systems are limited to 12 equations and 23 variables in the worker.');
    const exact = solveExactSystem(request.coefficients.map((row) => row.map(parseRational)), request.constants.map(parseRational), request.method);
    return toExactWire(exact);
  }
  if (request.operation === 'symbolic-expression') {
    const value = parseSymbolicExpression(request.expression);
    return { expression: formatSymbolic(value), restrictions: symbolicRestrictions(value) };
  }
  throw new TypeError('Unsupported worker calculation.');
}
