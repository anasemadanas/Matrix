import type { EigenResult } from '../../../core/eigen/types';

export function EigenvectorPlot({ result, matrix }: { readonly result: EigenResult; readonly matrix: readonly (readonly number[])[] }) {
  if (matrix.length !== 2 || matrix[0]!.length !== 2 || result.eigenpairs.some((pair) => pair.eigenvectors.some((vector) => vector.some((component) => Math.abs(component.imaginary) > 1e-9)))) return <p className="visualization-note">A real 2D vector plot is available for 2 × 2 matrices with real eigenvectors.</p>;
  const vectors = result.eigenpairs.flatMap((pair) => pair.eigenvectors.map((vector) => ({ value: vector.map((component) => component.real), label: `λ ${pair.value.real.toPrecision(4)}` }))).slice(0, 4);
  if (!vectors.length) return <p className="visualization-note">No real eigenvectors are available to plot.</p>;
  const limit = Math.max(1, ...vectors.flatMap(({ value }) => value.map(Math.abs))); const scale = 65 / limit;
  return <section className="eigenvector-plot"><span className="eyebrow">REAL EIGENVECTOR DIRECTIONS</span><svg viewBox="0 0 180 180" role="img" aria-label="Two dimensional eigenvector directions"><path className="plot-axis" d="M16 90H164 M90 164V16" />{vectors.map(({ value, label }, index) => { const x = value[0]! * scale; const y = value[1]! * scale; const color = index % 2 ? 'var(--plot-secondary)' : 'var(--accent)'; return <g key={`${label}-${index}`} style={{ color }}><path d={`M${90 - x} ${90 + y}L${90 + x} ${90 - y}`} stroke="currentColor" strokeWidth="2" /><text x={95 + x} y={85 - y}>{label}</text></g>; })}</svg><p>Arrows show the real eigenvector directions in the coordinate plane.</p></section>;
}
