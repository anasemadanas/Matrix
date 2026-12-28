import { reduceRows } from './reduceRows';
import { validateReductionInput, type RowReductionAlgorithm } from './algorithmHelpers';

export const gaussJordanAlgorithm: RowReductionAlgorithm = {
  descriptor: { id: 'row-reduction.gauss-jordan', name: 'Gauss-Jordan elimination', description: 'Forward and backward elimination to reduced row echelon form.', operation: 'row-reduction' },
  validate: validateReductionInput,
  execute: (input) => { const value = reduceRows(input, { reduced: true, pivoting: 'first-nonzero' }); return { value, solution: value.solution }; },
};
