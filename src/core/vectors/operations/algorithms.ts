import type { MatrixAlgorithm } from '../../algorithms/interfaces/MatrixAlgorithm';
import { AlgorithmRegistry } from '../../algorithms/registry/AlgorithmRegistry';
import { VectorError } from '../errors/VectorError';
import type { Vector, VectorCalculation, VectorOperationInput, VectorOperationOutput } from '../types/Vector';
import { validateVector } from '../validators/validateVector';
import { addVectors } from './addVectors';
import { angleBetween } from './angleBetween';
import { crossProduct } from './crossProduct';
import { distanceBetween } from './distance';
import { dotProduct } from './dotProduct';
import { vectorMagnitude } from './magnitude';
import { normalizeVector } from './normalizeVector';
import { areOrthogonal } from './orthogonality';
import { orthogonalProjection } from './orthogonalProjection';
import { projectVector } from './projection';
import { scaleVector } from './scaleVector';
import { subtractVectors } from './subtractVectors';
import { unitVector } from './unitVector';

export type VectorOperationAlgorithm = MatrixAlgorithm<VectorOperationInput, VectorOperationOutput>;

interface Definition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly vectorCount: 1 | 2;
  readonly requiresScalar?: boolean;
  readonly requiredDimension?: number;
  readonly allowDifferentDimensions?: boolean;
  readonly calculate: (vectors: readonly Vector[], input: VectorOperationInput) => VectorCalculation<unknown>;
  readonly validateExtra?: (input: VectorOperationInput) => readonly string[];
  readonly output: (value: unknown) => VectorOperationOutput;
}

function validateDefinition(def: Definition, input: VectorOperationInput): readonly string[] {
  const errors: string[] = [];
  if (input.vectors.length !== def.vectorCount) errors.push(`${def.name} requires ${def.vectorCount} vector(s).`);
  input.vectors.forEach((vector, index) => errors.push(...validateVector(vector).map((error) => `Vector ${index + 1}: ${error}`)));
  if (def.vectorCount === 2 && !def.allowDifferentDimensions && input.vectors[0] && input.vectors[1] && input.vectors[0].length !== input.vectors[1].length) errors.push('Vectors must have the same dimension.');
  if (def.requiredDimension !== undefined && input.vectors.some((vector) => vector.length !== def.requiredDimension)) errors.push(`${def.name} requires vectors of dimension ${def.requiredDimension}.`);
  if (def.requiresScalar && input.scalar === undefined) errors.push('Provide a scalar value.');
  if (input.scalar !== undefined && !Number.isFinite(input.scalar)) errors.push('Scalar must be a finite number.');
  if (input.tolerance !== undefined && (!Number.isFinite(input.tolerance) || input.tolerance < 0)) errors.push('Tolerance must be a finite non-negative number.');
  errors.push(...(def.validateExtra?.(input) ?? []));
  return errors;
}

function definition(def: Definition): VectorOperationAlgorithm {
  return {
    descriptor: { id: def.id, name: def.name, description: def.description, operation: 'vector-operation' },
    validate: (input) => validateDefinition(def, input),
    execute: (input) => {
      const errors = validateDefinition(def, input);
      if (errors.length) throw new VectorError(errors.join(' '), 'INVALID_VECTOR');
      const calculated = def.calculate(input.vectors, input);
      const value = def.output(calculated.value);
      const components = value.kind === 'vector' ? value.value : value.kind === 'angle' ? [value.value.radians, value.value.degrees] : value.kind === 'scalar' ? [value.value] : [];
      if (components.some((component) => !Number.isFinite(component))) throw new VectorError('The operation produced a non-finite result; rescale the inputs.', 'NUMERIC_OVERFLOW');
      return { value, solution: calculated.solution };
    },
  };
}

const vectorOutput = (value: unknown): VectorOperationOutput => ({ kind: 'vector', value: value as Vector });
const scalarOutput = (value: unknown): VectorOperationOutput => ({ kind: 'scalar', value: value as number });
const booleanOutput = (value: unknown): VectorOperationOutput => ({ kind: 'boolean', value: value as boolean });
const angleOutput = (value: unknown): VectorOperationOutput => ({ kind: 'angle', value: value as { readonly radians: number; readonly degrees: number } });
const first = (vectors: readonly Vector[]) => vectors[0]!;
const second = (vectors: readonly Vector[]) => vectors[1]!;
const tolerance = (input: VectorOperationInput) => input.tolerance ?? 1e-10;

export const vectorOperationAlgorithms: readonly VectorOperationAlgorithm[] = [
  definition({ id: 'vector.add', name: 'Vector addition', description: 'Add corresponding vector components.', vectorCount: 2, calculate: (v) => addVectors(first(v), second(v)), output: vectorOutput }),
  definition({ id: 'vector.subtract', name: 'Vector subtraction', description: 'Subtract corresponding vector components.', vectorCount: 2, calculate: (v) => subtractVectors(first(v), second(v)), output: vectorOutput }),
  definition({ id: 'vector.scale', name: 'Scalar multiplication', description: 'Multiply every component by a scalar.', vectorCount: 1, requiresScalar: true, calculate: (v, input) => scaleVector(first(v), input.scalar!), output: vectorOutput }),
  definition({ id: 'vector.dot', name: 'Dot product', description: 'Calculate the sum of component-wise products.', vectorCount: 2, calculate: (v) => dotProduct(first(v), second(v)), output: scalarOutput }),
  definition({ id: 'vector.cross', name: 'Cross product', description: 'Calculate the 3D cross product.', vectorCount: 2, requiredDimension: 3, calculate: (v) => crossProduct(first(v), second(v)), output: vectorOutput }),
  definition({ id: 'vector.magnitude', name: 'Magnitude', description: 'Calculate the Euclidean norm.', vectorCount: 1, calculate: (v) => vectorMagnitude(first(v)), output: scalarOutput }),
  definition({ id: 'vector.unit', name: 'Unit vector', description: 'Scale a nonzero vector to unit length.', vectorCount: 1, calculate: (v, input) => unitVector(first(v), tolerance(input)), output: vectorOutput }),
  definition({ id: 'vector.normalize', name: 'Normalize vector', description: 'Normalize a nonzero vector.', vectorCount: 1, calculate: (v, input) => normalizeVector(first(v), tolerance(input)), output: vectorOutput }),
  definition({ id: 'vector.angle', name: 'Angle between vectors', description: 'Calculate the angle in radians and degrees.', vectorCount: 2, calculate: (v, input) => angleBetween(first(v), second(v), tolerance(input)), output: angleOutput }),
  definition({ id: 'vector.distance', name: 'Distance', description: 'Calculate Euclidean distance between vectors.', vectorCount: 2, calculate: (v) => distanceBetween(first(v), second(v)), output: scalarOutput }),
  definition({ id: 'vector.projection', name: 'Projection', description: 'Project one vector onto another.', vectorCount: 2, calculate: (v, input) => projectVector(first(v), second(v), tolerance(input)), output: vectorOutput }),
  definition({ id: 'vector.orthogonal-component', name: 'Orthogonal component', description: 'Return the component perpendicular to a direction.', vectorCount: 2, calculate: (v, input) => orthogonalProjection(first(v), second(v), tolerance(input)), output: vectorOutput }),
  definition({ id: 'vector.orthogonality', name: 'Orthogonality check', description: 'Check whether two vectors are orthogonal within tolerance.', vectorCount: 2, calculate: (v, input) => areOrthogonal(first(v), second(v), tolerance(input)), output: booleanOutput }),
];

export const vectorOperationRegistry = new AlgorithmRegistry<VectorOperationAlgorithm>();
for (const algorithm of vectorOperationAlgorithms) vectorOperationRegistry.register(algorithm);
