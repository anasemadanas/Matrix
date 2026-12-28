import type { Matrix } from '../matrix/types/Matrix';
import { cSqrt, complex, cAdd, cSub, cScale } from './complex';
import type { Complex } from './types';

export function roots2x2(coefficients: readonly number[]): readonly Complex[] {
  const [_, linear, constant] = coefficients;
  const discriminant = linear! * linear! - 4 * constant!;
  const root = cSqrt(complex(discriminant));
  return [cScale(cAdd(complex(-linear!), root), 0.5), cScale(cSub(complex(-linear!), root), 0.5)];
}

export function roots3x3(coefficients: readonly number[]): readonly Complex[] {
  const a = coefficients[1]!; const b = coefficients[2]!; const c = coefficients[3]!;
  const p = b - a * a / 3;
  const q = 2 * a * a * a / 27 - a * b / 3 + c;
  const discriminant = (q / 2) ** 2 + (p / 3) ** 3;
  if (discriminant >= 0) {
    const squareRoot = Math.sqrt(discriminant);
    const first = Math.cbrt(-q / 2 + squareRoot);
    const second = Math.abs(first) > Number.EPSILON ? -p / (3 * first) : Math.cbrt(-q / 2 - squareRoot);
    const realRoot = first + second - a / 3;
    const realPart = -(first + second) / 2 - a / 3;
    const imaginaryPart = Math.sqrt(3) * (first - second) / 2;
    return [complex(realRoot), complex(realPart, imaginaryPart), complex(realPart, -imaginaryPart)];
  }
  const radius = 2 * Math.sqrt(-p / 3);
  const argument = Math.max(-1, Math.min(1, (3 * q / (2 * p)) * Math.sqrt(-3 / p)));
  const angle = Math.acos(argument) / 3;
  return [0, 1, 2].map((index) => complex(radius * Math.cos(angle - 2 * Math.PI * index / 3) - a / 3));
}

function identity(size: number): number[][] { return Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => Number(row === column))); }
function matMul(left: readonly (readonly number[])[], right: readonly (readonly number[])[]): number[][] { return left.map((row) => right[0]!.map((_, column) => row.reduce((sum, value, index) => sum + value * right[index]![column]!, 0))); }
function norm(values: readonly number[]): number { return values.reduce((value, item) => Math.hypot(value, item), 0); }

function hessenberg(matrix: Matrix): number[][] {
  const result = matrix.map((row) => [...row]);
  const size = result.length;
  for (let column = 0; column < size - 2; column += 1) {
    const vector = result.slice(column + 1).map((row) => row[column]!);
    const length = norm(vector);
    if (length === 0) continue;
    const alpha = vector[0]! >= 0 ? -length : length;
    vector[0] = vector[0]! - alpha;
    const divisor = vector.reduce((sum, value) => sum + value * value, 0);
    const beta = 2 / divisor;
    for (let targetColumn = column; targetColumn < size; targetColumn += 1) {
      const projection = beta * vector.reduce((sum, value, offset) => sum + value * result[column + 1 + offset]![targetColumn]!, 0);
      for (let offset = 0; offset < vector.length; offset += 1) result[column + 1 + offset]![targetColumn] = result[column + 1 + offset]![targetColumn]! - projection * vector[offset]!;
    }
    for (let targetRow = 0; targetRow < size; targetRow += 1) {
      const projection = beta * vector.reduce((sum, value, offset) => sum + result[targetRow]![column + 1 + offset]! * value, 0);
      for (let offset = 0; offset < vector.length; offset += 1) result[targetRow]![column + 1 + offset] = result[targetRow]![column + 1 + offset]! - projection * vector[offset]!;
    }
    for (let row = column + 2; row < size; row += 1) result[row]![column] = 0;
  }
  return result;
}

function qrDecompose(matrix: readonly (readonly number[])[]): { q: number[][]; r: number[][] } {
  const r = matrix.map((row) => [...row]);
  const q = identity(r.length);
  for (let column = 0; column < r.length - 1; column += 1) {
    const vector = r.slice(column).map((row) => row[column]!);
    const length = norm(vector);
    if (length === 0) continue;
    const alpha = vector[0]! >= 0 ? -length : length;
    vector[0] = vector[0]! - alpha;
    const divisor = vector.reduce((sum, value) => sum + value * value, 0);
    const beta = 2 / divisor;
    for (let targetColumn = column; targetColumn < r.length; targetColumn += 1) {
      const projection = beta * vector.reduce((sum, value, offset) => sum + value * r[column + offset]![targetColumn]!, 0);
      for (let offset = 0; offset < vector.length; offset += 1) r[column + offset]![targetColumn] = r[column + offset]![targetColumn]! - projection * vector[offset]!;
    }
    for (let targetRow = 0; targetRow < q.length; targetRow += 1) {
      const projection = beta * vector.reduce((sum, value, offset) => sum + q[targetRow]![column + offset]! * value, 0);
      for (let offset = 0; offset < vector.length; offset += 1) q[targetRow]![column + offset] = q[targetRow]![column + offset]! - projection * vector[offset]!;
    }
  }
  return { q, r };
}

function roots2x2Block(a: number, b: number, c: number, d: number): readonly Complex[] {
  const trace = a + d;
  const discriminant = (a - d) ** 2 + 4 * b * c;
  const squareRoot = cSqrt(complex(discriminant));
  return [cScale(cAdd(complex(trace), squareRoot), 0.5), cScale(cSub(complex(trace), squareRoot), 0.5)];
}

function wilkinsonShift(matrix: readonly (readonly number[])[], active: number): number {
  const a = matrix[active - 2]![active - 2]!; const b = matrix[active - 2]![active - 1]!;
  const c = matrix[active - 1]![active - 2]!; const d = matrix[active - 1]![active - 1]!;
  const halfDifference = (a - d) / 2;
  const discriminant = halfDifference * halfDifference + b * c;
  if (discriminant < 0) return (a + d) / 2;
  const root = Math.sqrt(discriminant);
  const first = (a + d) / 2 + root; const second = (a + d) / 2 - root;
  return Math.abs(first - d) < Math.abs(second - d) ? first : second;
}

export interface QrEigenvalueResult { readonly eigenvalues: readonly Complex[]; readonly iterations: number; readonly converged: boolean; readonly preprocessed: Matrix; readonly history: readonly { readonly before: Matrix; readonly after: Matrix; readonly shift: number; readonly activeSize: number; readonly residual: number; readonly iteration: number; readonly event: 'iteration' | 'deflation-1x1' | 'deflation-2x2' }[]; }

export function qrEigenvalues(matrix: Matrix, tolerance: number, maxIterations: number): QrEigenvalueResult {
  const h = hessenberg(matrix);
  const preprocessed = h.map((row) => [...row]);
  const eigenvalues: Complex[] = [];
  const history: { before: Matrix; after: Matrix; shift: number; activeSize: number; residual: number; iteration: number; event: 'iteration' | 'deflation-1x1' | 'deflation-2x2' }[] = [];
  let active = h.length;
  let iterations = 0;
  while (active > 0 && iterations < maxIterations) {
    if (active === 1) { const before = h.map((row) => [...row]); eigenvalues.push(complex(h[0]![0]!)); history.push({ before, after: h.map((row) => [...row]), shift: 0, activeSize: 1, residual: 0, iteration: iterations, event: 'deflation-1x1' }); active = 0; break; }
    const bottomResidual = Math.abs(h[active - 1]![active - 2]!);
    const bottomScale = 1 + Math.abs(h[active - 1]![active - 1]!) + Math.abs(h[active - 2]![active - 2]!);
    if (bottomResidual <= tolerance * bottomScale) {
      const before = h.map((row) => [...row]);
      h[active - 1]![active - 2] = 0;
      eigenvalues.push(complex(h[active - 1]![active - 1]!));
      history.push({ before, after: h.map((row) => [...row]), shift: 0, activeSize: active, residual: 0, iteration: iterations, event: 'deflation-1x1' });
      active -= 1;
      continue;
    }
    const pairIsolated = active === 2 || Math.abs(h[active - 2]![active - 3]!) <= tolerance * (1 + Math.abs(h[active - 2]![active - 2]!) + Math.abs(h[active - 3]![active - 3]!));
    if (pairIsolated) {
      const pair = roots2x2Block(h[active - 2]![active - 2]!, h[active - 2]![active - 1]!, h[active - 1]![active - 2]!, h[active - 1]![active - 1]!);
      eigenvalues.push(...pair);
      history.push({ before: h.map((row) => [...row]), after: h.map((row) => [...row]), shift: 0, activeSize: active, residual: bottomResidual, iteration: iterations, event: 'deflation-2x2' });
      active -= 2;
      continue;
    }
    const shift = wilkinsonShift(h, active);
    const before = h.map((row) => [...row]);
    const block = h.slice(0, active).map((row, rowIndex) => row.slice(0, active).map((value, columnIndex) => value - (rowIndex === columnIndex ? shift : 0)));
    const { q, r } = qrDecompose(block);
    const next = matMul(r, q);
    for (let row = 0; row < active; row += 1) for (let column = 0; column < active; column += 1) h[row]![column] = next[row]![column]! + (row === column ? shift : 0);
    iterations += 1;
    history.push({ before, after: h.map((row) => [...row]), shift, activeSize: active, residual: Math.abs(h[active - 1]![active - 2]!), iteration: iterations, event: 'iteration' });
  }
  const converged = active === 0;
  if (!converged) {
    if (active === 2) eigenvalues.push(...roots2x2Block(h[0]![0]!, h[0]![1]!, h[1]![0]!, h[1]![1]!));
    else for (let index = 0; index < active; index += 1) eigenvalues.push(complex(h[index]![index]!));
  }
  return { eigenvalues, iterations, converged, preprocessed, history };
}
