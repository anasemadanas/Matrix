export type Matrix = readonly (readonly number[])[];

export interface MatrixDimensions {
  readonly rows: number;
  readonly columns: number;
}
