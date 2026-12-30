import type { Solution } from '../../../core/solutions/models/SolutionStep';
import type { VectorOperationOutput } from '../../../core/vectors/types/Vector';
import { SolutionViewer } from '../../../shared/components/solutions/SolutionViewer';
import { VectorPlot2D } from '../../../shared/components/visualizations/VectorPlot2D';
import { Link } from 'react-router-dom';

interface VectorResultProps { readonly result: VectorOperationOutput; readonly solution: Solution; readonly explanation: string; readonly lesson: string; }

export function VectorResult({ result, solution, explanation, lesson }: VectorResultProps) {
  const value = result.kind === 'vector' ? `(${result.value.join(', ')})` : result.kind === 'angle' ? `${result.value.radians.toFixed(6)} rad · ${result.value.degrees.toFixed(4)}°` : String(result.value);
  const precisionNote = result.kind === 'boolean' ? 'The check uses the configured numerical tolerance.' : 'This result uses floating-point arithmetic.';
  return <section className="vector-result" aria-live="polite"><span className="eyebrow">RESULT · NUMERICAL</span><div className="vector-result-value">{value}</div><p>{explanation} {precisionNote} <Link to={`/learn/${lesson}`}>Learn the related concept</Link></p>{result.kind === 'vector' && <VectorPlot2D vector={result.value} label="Result vector" />}<SolutionViewer solution={solution} title="Vector solution" /> </section>;
}
