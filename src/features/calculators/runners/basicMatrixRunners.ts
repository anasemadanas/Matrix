import { addMatricesWithSolution } from '../../../core/matrix/operations/add';
import { subtractMatricesWithSolution } from '../../../core/matrix/operations/subtract';
import { multiplyMatricesWithSolution } from '../../../core/matrix/operations/multiply';
import { transposeMatrixWithSolution } from '../../../core/matrix/operations/transpose';
import { matrixTrace } from '../../../core/matrix/operations/trace';
import { isSquare, isSymmetric, isSkewSymmetric, isIdentity, isDiagonal, isUpperTriangular, isLowerTriangular, isZeroMatrix, isOrthogonal } from '../../../core/matrix/properties/matrixProperties';
import type { CalculatorRunner } from './types';

export const basicMatrixRunners: Readonly<Record<string, CalculatorRunner>> = {
  addition: ({ matrixA, matrixB, title }) => { const calculation = addMatricesWithSolution(matrixA, matrixB); return { title, matrix: calculation.value, solution: calculation.solution, original: matrixA, metadata: [`A: ${matrixA.length} × ${matrixA[0]!.length}`, `B: ${matrixB.length} × ${matrixB[0]!.length}`] }; },
  subtraction: ({ matrixA, matrixB, title }) => { const calculation = subtractMatricesWithSolution(matrixA, matrixB); return { title, matrix: calculation.value, solution: calculation.solution, original: matrixA, metadata: [`A: ${matrixA.length} × ${matrixA[0]!.length}`, `B: ${matrixB.length} × ${matrixB[0]!.length}`] }; },
  multiplication: ({ matrixA, matrixB, title }) => { const calculation = multiplyMatricesWithSolution(matrixA, matrixB); return { title, matrix: calculation.value, solution: calculation.solution, original: matrixA, metadata: [`A: ${matrixA.length} × ${matrixA[0]!.length}`, `B: ${matrixB.length} × ${matrixB[0]!.length}`] }; },
  transpose: ({ matrixA, title }) => { const calculation = transposeMatrixWithSolution(matrixA); return { title, matrix: calculation.value, solution: calculation.solution, original: matrixA }; },
  properties: ({ matrixA, title }) => { const facts = { Square: isSquare(matrixA), Symmetric: isSymmetric(matrixA), 'Skew-symmetric': isSkewSymmetric(matrixA), Identity: isIdentity(matrixA), Diagonal: isDiagonal(matrixA), 'Upper triangular': isUpperTriangular(matrixA), 'Lower triangular': isLowerTriangular(matrixA), 'Zero matrix': isZeroMatrix(matrixA), Orthogonal: isOrthogonal(matrixA) }; const trace = isSquare(matrixA) ? matrixTrace(matrixA) : undefined; return { title, value: `Trace: ${trace ?? 'requires square matrix'}`, original: matrixA, explanation: 'Properties were evaluated directly by the matrix engine using its configured comparison tolerance.', metadata: Object.entries(facts).map(([name, value]) => `${name}: ${value ? 'Yes' : 'No'}`), solution: { steps: [] } }; },
};
