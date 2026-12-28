import type { Matrix } from '../../matrix/types/Matrix';
import type { Solution } from '../../solutions/models/SolutionStep';
import type { Vector } from '../types/Vector';

export interface VectorSpaceInput {
  readonly vectors: readonly Vector[];
  readonly target?: Vector;
  readonly tolerance?: number;
}

export interface VectorSetAnalysis {
  readonly matrix: Matrix;
  readonly rref: Matrix;
  readonly rank: number;
  readonly pivotColumns: readonly number[];
  readonly independent: boolean;
  readonly basisVectors: readonly Vector[];
  readonly solution: Solution;
}

interface SpaceResultBase { readonly rank: number; readonly ambientDimension: number; readonly basisVectors: readonly Vector[]; readonly rref: Matrix; readonly solution: Solution; }
export interface IndependenceResult extends SpaceResultBase { readonly kind: 'independence'; readonly independent: boolean; readonly vectorCount: number; }
export interface DependenceResult extends SpaceResultBase { readonly kind: 'dependence'; readonly dependent: boolean; readonly vectorCount: number; }
export interface SpanResult extends SpaceResultBase { readonly kind: 'span'; readonly spanningVectors: readonly Vector[]; }
export interface BasisResult extends SpaceResultBase { readonly kind: 'basis'; readonly isBasisForSpan: true; }
export interface DimensionResult extends SpaceResultBase { readonly kind: 'dimension'; readonly dimension: number; }
export interface CoordinatesResult extends SpaceResultBase { readonly kind: 'coordinates'; readonly target: Vector; readonly coordinates: Vector; }

export type VectorSpaceResult = IndependenceResult | DependenceResult | SpanResult | BasisResult | DimensionResult | CoordinatesResult;
