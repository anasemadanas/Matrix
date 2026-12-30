import type { Solution } from '../../../core/solutions/models/SolutionStep';
import type { VectorSpaceResult as VectorSpaceValue } from '../../../core/vectors/space/types';
import { SolutionViewer } from '../../../shared/components/solutions/SolutionViewer';

export function VectorSpaceResult({ result, solution }: { readonly result: VectorSpaceValue; readonly solution: Solution }) {
  let summary = '';
  if (result.kind === 'independence') summary = result.independent ? 'The vectors are linearly independent.' : 'The vectors are linearly dependent.';
  if (result.kind === 'dependence') summary = result.dependent ? 'The vectors are linearly dependent.' : 'The vectors are linearly independent.';
  if (result.kind === 'span') summary = `The span has dimension ${result.rank}. A basis has ${result.basisVectors.length} vector(s).`;
  if (result.kind === 'basis') summary = `Selected ${result.basisVectors.length} original vector(s) as a basis for the span.`;
  if (result.kind === 'dimension') summary = `Dimension of the span: ${result.dimension}.`;
  if (result.kind === 'coordinates') summary = `Coordinates of (${result.target.join(', ')}) in this basis: (${result.coordinates.join(', ')}).`;
  return <section className="vector-result" aria-live="polite"><span className="eyebrow">VECTOR SPACE RESULT</span><div className="vector-result-value vector-space-summary">{summary}</div><div className="vector-space-stats"><span>RANK <strong>{result.rank}</strong></span><span>AMBIENT DIMENSION <strong>{result.ambientDimension}</strong></span><span>BASIS SIZE <strong>{result.basisVectors.length}</strong></span></div><SolutionViewer solution={solution} title="Vector space solution" /></section>;
}
