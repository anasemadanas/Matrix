import { reduceRows } from './reduceRows';
import { validateReductionInput, type RowReductionAlgorithm } from './algorithmHelpers';

export const gaussianEliminationAlgorithm: RowReductionAlgorithm = {
  descriptor: { id: 'row-reduction.gaussian', name: 'Gaussian elimination', description: 'Forward elimination with partial pivoting to a stable echelon form.', operation: 'row-reduction' },
  validate: validateReductionInput,
  execute: (input) => { const value = reduceRows(input, { reduced: false, pivoting: 'partial' }); return { value, solution: value.solution }; },
};
