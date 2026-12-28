import type { Matrix } from '../../matrix/types/Matrix';
import type { Solution } from '../../solutions/models/SolutionStep';
import type { Vector, VectorOperationOutput } from '../types/Vector';

export function vectorAsColumn(vector: Vector): Matrix { return vector.map((component) => [component]); }

function outputMatrix(output: VectorOperationOutput): Matrix {
  if (output.kind === 'vector') return vectorAsColumn(output.value);
  if (output.kind === 'angle') return [[output.value.radians, output.value.degrees]];
  return [[output.value ? 1 : 0]];
}

export function vectorSolution(operation: string, formula: string, explanation: string, vectors: readonly Vector[], output: VectorOperationOutput, metadata?: Readonly<Record<string, string | number | boolean>>): Solution {
  return { steps: [{ number: 1, operation, operationType: 'vector-operation', explanation, notation: formula, inputs: vectors.map(vectorAsColumn), before: vectors[0] ? vectorAsColumn(vectors[0]) : [], after: outputMatrix(output), ...(metadata ? { metadata } : {}) }] };
}
