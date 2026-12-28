import { rrefAlgorithm } from '../algorithms/row-reduction/rrefAlgorithm';
import type { Matrix } from '../matrix/types/Matrix';
import type { SolutionStep } from '../solutions/models/SolutionStep';
import { cAbs, cAdd, cDiv, cMul, cScale, cSub, complex } from './complex';
import type { Complex, ComplexVector } from './types';

function realify(matrix: readonly (readonly Complex[])[]): Matrix {
  const realRows = matrix.map((row) => [...row.map((value) => value.real), ...row.map((value) => -value.imaginary)]);
  const imaginaryRows = matrix.map((row) => [...row.map((value) => value.imaginary), ...row.map((value) => value.real)]);
  return [...realRows, ...imaginaryRows];
}

function normalize(vector: readonly Complex[]): ComplexVector {
  const length = vector.reduce((sum, value) => Math.hypot(sum, cAbs(value)), 0);
  return length === 0 ? vector : vector.map((value) => cScale(value, 1 / length));
}

function complexNullspace(input: readonly (readonly Complex[])[], tolerance: number): { vectors: readonly ComplexVector[]; steps: readonly SolutionStep[] } {
  const matrix = input.map((row) => [...row]);
  const steps: SolutionStep[] = [];
  const pivots: number[] = [];
  let pivotRow = 0;
  for (let column = 0; column < matrix[0]!.length && pivotRow < matrix.length; column += 1) {
    let selected = pivotRow;
    for (let row = pivotRow + 1; row < matrix.length; row += 1) if (cAbs(matrix[row]![column]!) > cAbs(matrix[selected]![column]!)) selected = row;
    if (cAbs(matrix[selected]![column]!) <= tolerance) continue;
    const before = realify(matrix);
    if (selected !== pivotRow) [matrix[selected], matrix[pivotRow]] = [matrix[pivotRow]!, matrix[selected]!];
    const pivot = matrix[pivotRow]![column]!;
    matrix[pivotRow] = matrix[pivotRow]!.map((value) => cDiv(value, pivot));
    steps.push({ number: steps.length + 1, operationType: 'eigenvector-solve', operation: `Normalize complex pivot in column ${column + 1}.`, explanation: 'Divide the pivot row by the selected complex pivot.', before, after: realify(matrix), notation: `R${pivotRow + 1} → R${pivotRow + 1}/(${pivot.real}+${pivot.imaginary}i)`, metadata: { pivotColumn: column + 1, pivotReal: pivot.real, pivotImaginary: pivot.imaginary } });
    for (let row = 0; row < matrix.length; row += 1) {
      if (row === pivotRow || cAbs(matrix[row]![column]!) <= tolerance) continue;
      const elimination = matrix[row]![column]!;
      const stateBefore = realify(matrix);
      matrix[row] = matrix[row]!.map((value, index) => cSub(value, cMul(elimination, matrix[pivotRow]![index]!)));
      matrix[row]![column] = complex(0);
      steps.push({ number: steps.length + 1, operationType: 'eigenvector-solve', operation: `Eliminate complex column ${column + 1} in row ${row + 1}.`, explanation: 'Use the normalized complex pivot row to clear this entry.', before: stateBefore, after: realify(matrix), notation: `R${row + 1} → R${row + 1} - (${elimination.real}+${elimination.imaginary}i)R${pivotRow + 1}`, metadata: { pivotColumn: column + 1, targetRow: row + 1, factorReal: elimination.real, factorImaginary: elimination.imaginary } });
    }
    pivots.push(column);
    pivotRow += 1;
  }
  const freeColumns = Array.from({ length: matrix[0]!.length }, (_, column) => column).filter((column) => !pivots.includes(column));
  const vectors = freeColumns.map((freeColumn) => {
    const vector = Array.from({ length: matrix[0]!.length }, () => complex(0));
    vector[freeColumn] = complex(1);
    pivots.forEach((pivotColumn, row) => { vector[pivotColumn] = cScale(matrix[row]![freeColumn]!, -1); });
    return normalize(vector);
  });
  return { vectors, steps };
}

export interface EigenvectorCalculation { readonly eigenvectors: readonly ComplexVector[]; readonly geometricMultiplicity: number; readonly steps: readonly SolutionStep[]; readonly verified: readonly boolean[]; }

export function calculateEigenvectors(matrix: Matrix, eigenvalue: Complex, tolerance: number): EigenvectorCalculation {
  const realEigenvalue = Math.abs(eigenvalue.imaginary) <= tolerance;
  if (realEigenvalue) {
    const shifted = matrix.map((row, rowIndex) => row.map((value, columnIndex) => value - (rowIndex === columnIndex ? eigenvalue.real : 0)));
    const reduced = rrefAlgorithm.execute({ matrix: shifted, tolerance }).value;
    const pivots = reduced.pivotColumns;
    const freeColumns = Array.from({ length: matrix.length }, (_, column) => column).filter((column) => !pivots.includes(column));
    const eigenvectors = freeColumns.map((freeColumn) => {
      const vector = Array.from({ length: matrix.length }, () => 0);
      vector[freeColumn] = 1;
      pivots.forEach((pivotColumn, row) => { vector[pivotColumn] = -reduced.matrix[row]![freeColumn]!; });
      const length = vector.reduce((norm, component) => Math.hypot(norm, component), 0);
      return vector.map((component) => complex(component / length));
    });
    const setup: SolutionStep = { number: 1, operationType: 'eigenvector-solve', operation: 'Construct A - λI', explanation: `Subtract λ = ${eigenvalue.real} from each diagonal entry and solve the homogeneous system (A - λI)v = 0 using the shared RREF implementation.`, before: matrix, after: shifted, notation: `A - ${eigenvalue.real}I`, metadata: { eigenvalue: eigenvalue.real } };
    const steps = [setup, ...reduced.solution.steps.map((step, index) => ({ ...step, number: index + 2, explanation: `Solve (A - λI)v = 0: ${step.explanation}` }))];
    const verified = eigenvectors.map((vector) => verifyEigenvector(matrix, eigenvalue, vector, tolerance));
    return { eigenvectors, geometricMultiplicity: eigenvectors.length, steps, verified };
  }

  const shifted: Complex[][] = matrix.map((row, rowIndex) => row.map((value, columnIndex) => complex(value - (rowIndex === columnIndex ? eigenvalue.real : 0), rowIndex === columnIndex ? -eigenvalue.imaginary : 0)));
  const reduced = complexNullspace(shifted, tolerance);
  const originalComplex = matrix.map((row) => row.map((value) => complex(value)));
  const setup: SolutionStep = { number: 1, operationType: 'eigenvector-solve', operation: 'Construct complex A - λI', explanation: `Solve (A - (${eigenvalue.real}+${eigenvalue.imaginary}i)I)v = 0 using complex row reduction.`, before: realify(originalComplex), after: realify(shifted), notation: `A - (${eigenvalue.real}+${eigenvalue.imaginary}i)I`, metadata: { eigenvalueReal: eigenvalue.real, eigenvalueImaginary: eigenvalue.imaginary } };
  const steps = [setup, ...reduced.steps.map((step, index) => ({ ...step, number: index + 2 }))];
  const verified = reduced.vectors.map((vector) => verifyEigenvector(matrix, eigenvalue, vector, tolerance));
  return { eigenvectors: reduced.vectors, geometricMultiplicity: reduced.vectors.length, steps, verified };
}

export function verifyEigenvector(matrix: Matrix, eigenvalue: Complex, vector: ComplexVector, tolerance: number): boolean {
  const residual = matrix.map((row, rowIndex) => {
    const product = row.reduce((sum, value, column) => cAdd(sum, cScale(vector[column]!, value)), complex(0));
    return cAbs(cSub(product, cMul(eigenvalue, vector[rowIndex]!)));
  });
  return residual.every((value) => value <= tolerance * (1 + Math.abs(eigenvalue.real) + Math.abs(eigenvalue.imaginary)));
}
