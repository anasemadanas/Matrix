export type Point2 = readonly [number, number];
export function transformPoint2(matrix: readonly (readonly number[])[], point: Point2): Point2 {
  if (matrix.length !== 2 || matrix.some((row) => row.length !== 2) || point.some((value) => !Number.isFinite(value)) || matrix.some((row) => row.some((value) => !Number.isFinite(value)))) throw new TypeError('A 2D transformation needs a finite 2×2 matrix and point.');
  return [matrix[0]![0]! * point[0] + matrix[0]![1]! * point[1], matrix[1]![0]! * point[0] + matrix[1]![1]! * point[1]];
}
export function interpolateMatrix2(from: readonly (readonly number[])[], to: readonly (readonly number[])[], progress: number): number[][] {
  if (from.length !== 2 || to.length !== 2 || [...from, ...to].some((row) => row.length !== 2 || row.some((value) => !Number.isFinite(value))) || !Number.isFinite(progress) || progress < 0 || progress > 1) throw new TypeError('Interpolation needs finite 2×2 matrices and progress from 0 to 1.');
  return from.map((row, i) => row.map((value, j) => value * (1 - progress) + to[i]![j]! * progress));
}
export function lineSegmentInBox(a: number, b: number, c: number, bound = 5): readonly [Point2, Point2] | undefined {
  if (![a, b, c, bound].every(Number.isFinite) || bound <= 0) throw new TypeError('Line coefficients must be finite and bound positive.');
  if (Math.abs(a) + Math.abs(b) === 0) return undefined;
  const candidates: Point2[] = [];
  if (Math.abs(b) > 1e-12) for (const x of [-bound, bound]) { const y = (c - a * x) / b; if (y >= -bound && y <= bound) candidates.push([x, y]); }
  if (Math.abs(a) > 1e-12) for (const y of [-bound, bound]) { const x = (c - b * y) / a; if (x >= -bound && x <= bound) candidates.push([x, y]); }
  const unique = candidates.filter((point, index) => !candidates.slice(0, index).some((prior) => Math.hypot(point[0] - prior[0], point[1] - prior[1]) < 1e-9));
  return unique.length >= 2 ? [unique[0]!, unique[1]!] : undefined;
}
export function prepareSvdStages(u: readonly (readonly number[])[], singularValues: readonly number[], v: readonly (readonly number[])[], rank: number, samples = 48): readonly (readonly Point2[])[] {
  if (u.length !== 2 || v.length !== 2 || u.some((row) => row.length !== 2) || v.some((row) => row.length !== 2) || singularValues.length !== 2 || !Number.isInteger(rank) || rank < 0 || rank > 2 || !Number.isInteger(samples) || samples < 3) throw new TypeError('SVD visualization needs finite 2D factors, rank 0–2, and at least 3 samples.');
  const vTranspose = [[v[0]![0]!,v[1]![0]!],[v[0]![1]!,v[1]![1]!]]; const sigma = [[rank > 0 ? singularValues[0]! : 0,0],[0,rank > 1 ? singularValues[1]! : 0]];
  const points = Array.from({length:samples},(_,index):Point2=>[Math.cos(index*2*Math.PI/samples),Math.sin(index*2*Math.PI/samples)]);
  const afterV = points.map((point)=>transformPoint2(vTranspose,point)); const afterSigma=afterV.map((point)=>transformPoint2(sigma,point)); const afterU=afterSigma.map((point)=>transformPoint2(u,point)); return [afterV,afterSigma,afterU];
}
export function spanParallelogram(basis: readonly (readonly number[])[], amount=2): readonly Point2[] | undefined { if (basis.length < 2 || basis[0]!.length !== 2 || basis[1]!.length !== 2 || !Number.isFinite(amount) || amount <= 0) return undefined; const matrix=[[basis[0]![0]!,basis[1]![0]!],[basis[0]![1]!,basis[1]![1]!]]; return [[-amount,-amount],[amount,-amount],[amount,amount],[-amount,amount]].map((point)=>transformPoint2(matrix,point as [number,number])); }
