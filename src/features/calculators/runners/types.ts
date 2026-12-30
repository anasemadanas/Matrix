import type { Matrix } from '../../../core/matrix/types/Matrix';
import type { CalculationView } from '../components/CalculationResultPanel';

export interface CalculatorRunInput { readonly tool: string; readonly title: string; readonly matrixA: Matrix; readonly matrixB: Matrix; readonly method: string; }
export type CalculatorRunner = (input: CalculatorRunInput) => CalculationView;
