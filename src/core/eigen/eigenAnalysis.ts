import { gaussJordanInverseAlgorithm } from '../algorithms/inverse/gaussJordanInverseAlgorithm';
import { matricesEqual } from '../matrix/operations/equals';
import { multiplyMatrices } from '../matrix/operations/multiply';
import type { Matrix } from '../matrix/types/Matrix';
import type { SolutionStep } from '../solutions/models/SolutionStep';
import { characteristicPolynomial } from './characteristicPolynomial';
import { cAbs, cAdd, cMul, complex } from './complex';
import { EigenError } from './errors/EigenError';
import { calculateEigenvectors } from './eigenvectors';
import { qrEigenvalues, roots2x2, roots3x3 } from './eigenvalueSolvers';
import type { Complex, EigenInput, EigenResult, EigenvalueMethod } from './types';

export function validateEigenInput(input: EigenInput): readonly string[] {
  const matrix = input.matrix;
  if (!matrix || matrix.length === 0 || matrix[0]?.length === 0) return ['Provide a non-empty square matrix.'];
  if (matrix.some((row) => row.length !== matrix.length)) return ['Eigenvalue calculations require a square matrix.'];
  if (matrix.some((row) => row.some((value) => !Number.isFinite(value)))) return ['Matrix entries must be finite numbers.'];
  if (input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0)) return ['Tolerance must be a finite non-negative number.'];
  if (input.maxIterations !== undefined && (!Number.isInteger(input.maxIterations) || input.maxIterations < 1)) return ['Maximum iterations must be a positive integer.'];
  if (input.eigenvalue && (!Number.isFinite(input.eigenvalue.real) || !Number.isFinite(input.eigenvalue.imaginary))) return ['Eigenvalue components must be finite numbers.'];
  return [];
}

function groupEigenvalues(values: readonly Complex[], tolerance: number): { value: Complex; multiplicity: number }[] {
  const groups: { value: Complex; multiplicity: number }[] = [];
  for (const value of values) {
    const existing = groups.find((item) => cAbs({ real: item.value.real - value.real, imaginary: item.value.imaginary - value.imaginary }) <= tolerance * (1 + cAbs(value)));
    if (existing) existing.multiplicity += 1;
    else groups.push({ value, multiplicity: 1 });
  }
  return groups;
}

function formatComplex(value: Complex, tolerance: number): string {
  if (Math.abs(value.imaginary) <= tolerance) return `${value.real}`;
  return `${value.real}${value.imaginary < 0 ? ' - ' : ' + '}${Math.abs(value.imaginary)}i`;
}

function realMatrixFromEigenvectors(vectors: readonly (readonly Complex[])[]): Matrix {
  return Array.from({ length: vectors[0]!.length }, (_, row) => vectors.map((vector) => vector[row]!.real));
}

function diagonalize(matrix: Matrix, eigenpairs: EigenResult['eigenpairs'], tolerance: number, steps: SolutionStep[], warnings: string[]): Pick<EigenResult, 'diagonalizationStatus' | 'diagonalizationExplanation' | 'matrixP' | 'diagonalD' | 'inverseP' | 'diagonalizationVerified'> {
  if (eigenpairs.some((pair) => Math.abs(pair.value.imaginary) > tolerance || pair.eigenvectors.some((vector) => vector.some((value) => Math.abs(value.imaginary) > tolerance)))) {
    return { diagonalizationStatus: 'unsupported-complex', diagonalizationExplanation: 'The matrix has complex eigenvalues or eigenvectors. Complex eigenvalue calculations are supported, but complex P·D·P⁻¹ construction is not implemented.' };
  }
  const columns = eigenpairs.flatMap((pair) => pair.eigenvectors.slice(0, pair.algebraicMultiplicity).map((vector) => ({ value: pair.value.real, vector })));
  if (columns.length !== matrix.length) {
    const deficient = eigenpairs.find((pair) => pair.geometricMultiplicity < pair.algebraicMultiplicity);
    const explanation = deficient ? `Not diagonalizable: eigenvalue ${deficient.value.real} has algebraic multiplicity ${deficient.algebraicMultiplicity} but geometric multiplicity ${deficient.geometricMultiplicity}.` : `Not diagonalizable: only ${columns.length} independent eigenvectors were found for dimension ${matrix.length}.`;
    steps.push({ number: steps.length + 1, operationType: 'diagonalization', operation: 'Detect failure of diagonalization', explanation, before: matrix, after: matrix, notation: 'Σ geometric multiplicities < n', metadata: { eigenvectorCount: columns.length, dimension: matrix.length } });
    return { diagonalizationStatus: 'not-diagonalizable', diagonalizationExplanation: explanation };
  }
  const p = realMatrixFromEigenvectors(columns.map((column) => column.vector));
  const d = Array.from({ length: matrix.length }, (_, row) => Array.from({ length: matrix.length }, (_, column) => row === column ? columns[row]!.value : 0));
  const inverseResult = gaussJordanInverseAlgorithm.execute({ matrix: p, tolerance }).value;
  if (!inverseResult.inverseMatrix) {
    const explanation = 'The eigenvector matrix P was numerically singular, so its inverse could not be formed reliably.';
    warnings.push(explanation);
    return { diagonalizationStatus: 'not-diagonalizable', diagonalizationExplanation: explanation, matrixP: p, diagonalD: d };
  }
  const reconstructed = multiplyMatrices(multiplyMatrices(p, d), inverseResult.inverseMatrix);
  const verified = matricesEqual(reconstructed, matrix, tolerance * 20);
  const explanation = verified ? 'A = P·D·P⁻¹ was verified within tolerance.' : 'A full real eigenvector basis was found, but P·D·P⁻¹ did not reconstruct A within tolerance.';
  if (!verified) warnings.push(explanation);
  steps.push({ number: steps.length + 1, operationType: 'diagonalization', operation: 'Verify diagonalization', explanation, before: matrix, after: reconstructed, notation: 'A ≈ P·D·P⁻¹', metadata: { verified, tolerance } });
  return { diagonalizationStatus: verified ? 'diagonalizable' : 'not-diagonalizable', diagonalizationExplanation: explanation, matrixP: p, diagonalD: d, inverseP: inverseResult.inverseMatrix, diagonalizationVerified: verified };
}

export function calculateEigenAnalysis(input: EigenInput, method: EigenvalueMethod): EigenResult {
  const validationErrors = validateEigenInput(input);
  if (validationErrors.length) throw new EigenError(validationErrors.join(' '));
  const tolerance = input.tolerance ?? 1e-10;
  const polynomial = characteristicPolynomial(input.matrix);
  const steps: SolutionStep[] = [...polynomial.solution.steps];
  const warnings: string[] = [];
  let eigenvalues: readonly Complex[];
  let iterations = 0;
  let converged = true;
  if (method === 'characteristic-polynomial') {
    if (input.matrix.length > 3) throw new EigenError('Characteristic-polynomial root solving is provided for matrices up to 3×3; use QR iteration for larger matrices.');
    eigenvalues = input.matrix.length === 1 ? [complex(-polynomial.coefficients[1]!)] : input.matrix.length === 2 ? roots2x2(polynomial.coefficients) : roots3x3(polynomial.coefficients);
    steps.push({ number: steps.length + 1, operationType: 'characteristic-polynomial', operation: 'Calculate numerical polynomial roots', explanation: `Numerically solve p(λ) = 0 for ${eigenvalues.map((value) => formatComplex(value, tolerance)).join(', ')}. These are floating-point approximations, not exact symbolic values.`, before: [polynomial.coefficients], after: [eigenvalues.flatMap((value) => [value.real, value.imaginary])], notation: `p(λ) = 0`, metadata: { rootCount: eigenvalues.length } });
  } else {
    const qr = qrEigenvalues(input.matrix, tolerance, input.maxIterations ?? 2000);
    eigenvalues = qr.eigenvalues;
    iterations = qr.iterations;
    converged = qr.converged;
    steps.push({ number: steps.length + 1, operationType: 'qr-iteration', operation: 'Reduce matrix to Hessenberg form', explanation: 'Householder similarity transformations reduce the matrix to upper Hessenberg form before shifted QR iteration.', before: input.matrix, after: qr.preprocessed, notation: 'H = QᵀAQ', metadata: { dimension: input.matrix.length } });
    for (const history of qr.history) steps.push({ number: steps.length + 1, operationType: 'qr-iteration', operation: history.event === 'iteration' ? `QR iteration ${history.iteration}` : history.event === 'deflation-1x1' ? 'Deflate a 1×1 Schur block' : 'Extract a 2×2 Schur block', explanation: `${history.event === 'iteration' ? `Shift μ = ${history.shift};` : 'Schur deflation;'} active size ${history.activeSize}, subdiagonal residual ${history.residual}.`, before: history.before, after: history.after, notation: history.event === 'iteration' ? `Hₖ₊₁ = RₖQₖ + μI` : history.event, metadata: { shift: history.shift, activeSize: history.activeSize, residual: history.residual, iteration: history.iteration, event: history.event } });
    if (!converged) warnings.push(`Shifted QR iteration did not fully converge within ${input.maxIterations ?? 2000} iterations; remaining diagonal/block values are approximations.`);
  }

  if (eigenvalues.some((value) => !Number.isFinite(value.real) || !Number.isFinite(value.imaginary))) {
    throw new EigenError('Eigenvalue calculation exceeded the finite numeric range.');
  }
  const grouped = groupEigenvalues(eigenvalues, tolerance);
  const eigenpairs: EigenResult['eigenpairs'][number][] = [];
  for (const group of grouped) {
    const calculation = calculateEigenvectors(input.matrix, group.value, tolerance);
    eigenpairs.push({ value: group.value, algebraicMultiplicity: group.multiplicity, geometricMultiplicity: calculation.geometricMultiplicity, eigenvectors: calculation.eigenvectors });
    steps.push({ number: steps.length + 1, operationType: 'eigenvector-solve', operation: `Record eigenspace for λ = ${formatComplex(group.value, tolerance)}`, explanation: `Algebraic multiplicity ${group.multiplicity}; geometric multiplicity ${calculation.geometricMultiplicity}.`, before: input.matrix, after: input.matrix, notation: `Eλ = null(A - λI)`, metadata: { algebraicMultiplicity: group.multiplicity, geometricMultiplicity: calculation.geometricMultiplicity } });
    for (const step of calculation.steps) steps.push({ ...step, number: steps.length + 1 });
    calculation.verified.forEach((verified, index) => {
      if (!verified) warnings.push(`Eigenvector ${index + 1} for λ = ${formatComplex(group.value, tolerance)} did not pass the residual check.`);
      steps.push({ number: steps.length + 1, operationType: 'eigenvalue-verification', operation: `Verify eigenvector ${index + 1}`, explanation: verified ? `A·v ≈ λv within tolerance ${tolerance}.` : `A·v and λv differ beyond tolerance ${tolerance}.`, before: input.matrix, after: input.matrix, notation: '‖Av - λv‖ ≤ tolerance', metadata: { verified, eigenvalueReal: group.value.real, eigenvalueImaginary: group.value.imaginary } });
    });
  }
  const eigenvalueSum = eigenvalues.reduce((sum, value) => cAdd(sum, value), complex(0));
  const eigenvalueProduct = eigenvalues.reduce((product, value) => cMul(product, value), complex(1));
  const diagonalization = diagonalize(input.matrix, eigenpairs, tolerance, steps, warnings);
  return { kind: 'eigenvalues', method, approximation: true, characteristicPolynomial: polynomial.coefficients, eigenpairs, eigenvalueSum, eigenvalueProduct, iterations, converged, ...diagonalization, warnings, solution: { steps } };
}
