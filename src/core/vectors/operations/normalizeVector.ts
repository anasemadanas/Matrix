import type { Vector, VectorCalculation } from '../types/Vector';
import { unitVector } from './unitVector';

export function normalizeVector(vector: Vector, tolerance = 1e-10): VectorCalculation<Vector> {
  const result = unitVector(vector, tolerance);
  return { value: result.value, solution: { steps: result.solution.steps.map((step) => ({ ...step, operation: 'Normalize vector', explanation: `Normalization produces a unit vector. ${step.explanation}` })) } };
}
