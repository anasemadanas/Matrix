import { reduceRows } from './reduceRows';
import { validateReductionInput, type RowReductionAlgorithm } from './algorithmHelpers';

export const refAlgorithm: RowReductionAlgorithm = {
  descriptor: { id: 'row-reduction.ref', name: 'Row echelon form (REF)', description: 'Forward elimination with row swaps and row replacements.', operation: 'row-reduction' },
  validate: validateReductionInput,
  execute: (input) => { const value = reduceRows(input, { reduced: false, pivoting: 'first-nonzero' }); return { value, solution: value.solution }; },
};
