import type { MatrixAlgorithm } from '../algorithms/interfaces/MatrixAlgorithm';
import { AlgorithmRegistry } from '../algorithms/registry/AlgorithmRegistry';
import { characteristicPolynomial } from './characteristicPolynomial';
import { calculateEigenAnalysis, validateEigenInput } from './eigenAnalysis';
import { EigenError } from './errors/EigenError';
import { calculateEigenvectors } from './eigenvectors';
import type { EigenInput, EigenOperationResult } from './types';

export type EigenAlgorithm = MatrixAlgorithm<EigenInput, EigenOperationResult>;

export const characteristicPolynomialAlgorithm: EigenAlgorithm = {
  descriptor: { id: 'eigen.characteristic-polynomial', name: 'Characteristic polynomial', description: 'Calculate polynomial coefficients with Faddeev–LeVerrier.', operation: 'eigenvalues' },
  validate: validateEigenInput,
  execute: (input) => {
    const errors = validateEigenInput(input);
    if (errors.length) throw new EigenError(errors.join(' '));
    const value = characteristicPolynomial(input.matrix);
    return { value, solution: value.solution };
  },
};

export const smallMatrixEigenvalueAlgorithm: EigenAlgorithm = {
  descriptor: { id: 'eigen.characteristic-roots', name: 'Characteristic roots (up to 3×3)', description: 'Use analytic quadratic or cubic roots of the characteristic polynomial.', operation: 'eigenvalues' },
  validate: (input) => [...validateEigenInput(input), ...(input.matrix.length > 3 ? ['Characteristic root solving is supported through 3×3; use QR iteration for larger matrices.'] : [])],
  execute: (input) => { const value = calculateEigenAnalysis(input, 'characteristic-polynomial'); return { value, solution: value.solution }; },
};

export const qrEigenvalueAlgorithm: EigenAlgorithm = {
  descriptor: { id: 'eigen.qr-iteration', name: 'Shifted QR iteration', description: 'Use Householder Hessenberg reduction and shifted QR iteration.', operation: 'eigenvalues' },
  validate: validateEigenInput,
  execute: (input) => { const value = calculateEigenAnalysis(input, 'qr-iteration'); return { value, solution: value.solution }; },
};

export const eigenvectorAlgorithm: EigenAlgorithm = {
  descriptor: { id: 'eigen.eigenvectors', name: 'Eigenvectors and eigenspace', description: 'Solve (A - λI)v = 0 using RREF for real λ and complex row reduction otherwise.', operation: 'eigenvectors' },
  validate: (input) => [...validateEigenInput(input), ...(!input.eigenvalue ? ['Provide an eigenvalue to calculate its eigenspace.'] : [])],
  execute: (input) => {
    const errors = [...validateEigenInput(input), ...(!input.eigenvalue ? ['Provide an eigenvalue to calculate its eigenspace.'] : [])];
    if (errors.length) throw new EigenError(errors.join(' '));
    const calculation = calculateEigenvectors(input.matrix, input.eigenvalue!, input.tolerance ?? 1e-10);
    const value = { kind: 'eigenvectors' as const, eigenvalue: input.eigenvalue!, eigenvectors: calculation.eigenvectors, geometricMultiplicity: calculation.geometricMultiplicity, verified: calculation.verified, solution: { steps: calculation.steps } };
    return { value, solution: value.solution };
  },
};

export const diagonalizationAlgorithm: EigenAlgorithm = {
  descriptor: { id: 'eigen.diagonalization', name: 'Diagonalization analysis', description: 'Find an eigenbasis when possible and verify A = P·D·P⁻¹.', operation: 'analysis' },
  validate: validateEigenInput,
  execute: (input) => {
    const errors = validateEigenInput(input);
    if (errors.length) throw new EigenError(errors.join(' '));
    const value = calculateEigenAnalysis(input, input.matrix.length <= 3 ? 'characteristic-polynomial' : 'qr-iteration');
    return { value, solution: value.solution };
  },
};

export const eigenvalueRegistry = new AlgorithmRegistry<EigenAlgorithm>();
eigenvalueRegistry.register(characteristicPolynomialAlgorithm);
eigenvalueRegistry.register(smallMatrixEigenvalueAlgorithm);
eigenvalueRegistry.register(qrEigenvalueAlgorithm);

export const eigenvectorRegistry = new AlgorithmRegistry<EigenAlgorithm>();
eigenvectorRegistry.register(eigenvectorAlgorithm);

export const diagonalizationRegistry = new AlgorithmRegistry<EigenAlgorithm>();
diagonalizationRegistry.register(diagonalizationAlgorithm);
