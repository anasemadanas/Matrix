import { multiplyMatrices } from '../matrix/operations/multiply';
import { matrixTrace } from '../matrix/operations/trace';
import { createIdentity } from '../matrix/models/createMatrix';
import { validateMatrix } from '../matrix/validators/validateMatrix';
import type { Matrix } from '../matrix/types/Matrix';
import type { SolutionStep } from '../solutions/models/SolutionStep';
import { EigenError } from './errors/EigenError';
import type { CharacteristicPolynomialResult } from './types';

export function characteristicPolynomial(matrix: Matrix): CharacteristicPolynomialResult {
  const validation = validateMatrix(matrix);
  if (!validation.valid) throw new EigenError(validation.message);
  if (validation.dimensions.rows !== validation.dimensions.columns) throw new EigenError('Characteristic polynomial requires a square matrix.');
  const size = matrix.length;
  const identity = createIdentity(size);
  let b: Matrix = identity;
  const coefficients = [1];
  const steps: SolutionStep[] = [];
  for (let order = 1; order <= size; order += 1) {
    const product = multiplyMatrices(matrix, b);
    const coefficient = -matrixTrace(product) / order;
    coefficients.push(coefficient);
    const next = product.map((row, rowIndex) => row.map((value, columnIndex) => value + coefficient * identity[rowIndex]![columnIndex]!));
    steps.push({ number: steps.length + 1, operationType: 'characteristic-polynomial', operation: `Calculate coefficient c${order}`, explanation: `Faddeev–LeVerrier: c${order} = -trace(A·B${order - 1})/${order} = ${coefficient}.`, before: b, after: next, notation: `c${order} = ${coefficient}`, metadata: { order, coefficient } });
    b = next;
  }
  const polynomial = coefficients.map((coefficient, index) => ({ coefficient, power: size - index })).map(({ coefficient, power }) => power === 0 ? `${coefficient}` : `${coefficient}λ${power === 1 ? '' : `^${power}`}`).join(' + ').replaceAll('+ -', '- ');
  steps.push({ number: steps.length + 1, operationType: 'characteristic-polynomial', operation: 'Form the characteristic polynomial', explanation: `The numerical polynomial det(λI - A) is ${polynomial}.`, before: matrix, after: matrix, notation: `p(λ) = ${polynomial}`, metadata: { degree: size } });
  return { kind: 'characteristic-polynomial', coefficients, degree: size, solution: { steps } };
}
