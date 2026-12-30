import { basicMatrixRunners } from './basicMatrixRunners';
import { registeredAlgorithmRunners } from './registeredAlgorithmRunners';
import type { CalculatorRunner } from './types';

export const calculatorRunners: Readonly<Record<string, CalculatorRunner>> = { ...basicMatrixRunners, ...registeredAlgorithmRunners };
