import type { Solution } from '../../solutions/models/SolutionStep';

export type Vector = readonly number[];

export interface VectorCalculation<T> { readonly value: T; readonly solution: Solution; }

export interface VectorOperationInput { readonly vectors: readonly Vector[]; readonly scalar?: number; readonly tolerance?: number; }

export type VectorOperationOutput =
  | { readonly kind: 'vector'; readonly value: Vector }
  | { readonly kind: 'scalar'; readonly value: number }
  | { readonly kind: 'boolean'; readonly value: boolean }
  | { readonly kind: 'angle'; readonly value: { readonly radians: number; readonly degrees: number } };
