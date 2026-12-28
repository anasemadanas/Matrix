import type { Vector, VectorCalculation } from '../types/Vector';
import { projectVector } from './projection';
import { subtractVectors } from './subtractVectors';

/** Returns the component of vector orthogonal to the direction `onto` (the rejection). */
export function orthogonalProjection(vector: Vector, onto: Vector, tolerance = 1e-10): VectorCalculation<Vector> {
  const projection = projectVector(vector, onto, tolerance);
  const result = subtractVectors(vector, projection.value);
  return { value: result.value, solution: { steps: [...projection.solution.steps, ...result.solution.steps.map((step, index) => ({ ...step, number: projection.solution.steps.length + index + 1, operation: 'Orthogonal projection', explanation: `Subtract the component parallel to the selected direction. ${step.explanation}`, notation: `v⊥ = v - projᵤ(v)` }))] } };
}
