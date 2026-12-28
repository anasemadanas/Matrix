import { reduceRows } from './reduceRows';
import { validateReductionInput, type RowReductionAlgorithm } from './algorithmHelpers';

export const rrefAlgorithm: RowReductionAlgorithm = {
  descriptor: { id: 'row-reduction.rref', name: 'Reduced row echelon form (RREF)', description: 'Gauss-Jordan reduction to reduced row echelon form.', operation: 'row-reduction' },
  validate: validateReductionInput,
  execute: (input) => { const value = reduceRows(input, { reduced: true, pivoting: 'partial' }); return { value, solution: value.solution }; },
};
