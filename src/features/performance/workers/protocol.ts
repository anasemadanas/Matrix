export type WorkerCalculationRequest =
  | { readonly requestId: string; readonly operation: 'svd'; readonly matrix: readonly (readonly number[])[]; readonly tolerance?: number; readonly maxIterations?: number }
  | { readonly requestId: string; readonly operation: 'exact-system'; readonly coefficients: readonly (readonly string[])[]; readonly constants: readonly string[]; readonly method?: 'gaussian' | 'gauss-jordan' | 'cramer' | 'inverse' | 'lu' }
  | { readonly requestId: string; readonly operation: 'symbolic-expression'; readonly expression: string };
export type WorkerCalculationInput = WorkerCalculationRequest extends infer Request ? Request extends { readonly requestId: string } ? Omit<Request, 'requestId'> : never : never;

export type ExactSystemWire = {
  readonly classification: 'unique' | 'infinite' | 'none'; readonly rank: number; readonly pivotColumns: readonly number[]; readonly freeColumns: readonly number[];
  readonly particular?: readonly string[]; readonly basis: readonly (readonly string[])[]; readonly method: string; readonly methodAvailable: boolean; readonly methodMessage: string;
  readonly verification: 'passed' | 'failed' | 'not-applicable'; readonly contradiction?: { readonly row: number; readonly value: string };
  readonly steps: readonly { readonly notation: string; readonly explanation: string; readonly matrix: readonly (readonly string[])[] }[];
};
export type WorkerCalculationMessage =
  | { readonly requestId: string; readonly type: 'progress'; readonly stage: string; readonly completed: number; readonly total: number }
  | { readonly requestId: string; readonly type: 'result'; readonly result: unknown }
  | { readonly requestId: string; readonly type: 'error'; readonly message: string };
