import type { Solution } from '../../../core/solutions/models/SolutionStep';
import type { VectorOperationOutput } from '../../../core/vectors/types/Vector';

interface VectorResultProps { readonly result: VectorOperationOutput; readonly solution: Solution; }

export function VectorResult({ result, solution }: VectorResultProps) {
  const value = result.kind === 'vector' ? `(${result.value.join(', ')})` : result.kind === 'angle' ? `${result.value.radians.toFixed(6)} rad · ${result.value.degrees.toFixed(4)}°` : String(result.value);
  return <section className="vector-result" aria-live="polite"><span className="eyebrow">RESULT</span><div className="vector-result-value">{value}</div><ol className="vector-steps">{solution.steps.map((step) => <li key={step.number}><span>{String(step.number).padStart(2, '0')}</span><div><strong>{step.operation}</strong><code>{step.notation}</code><p>{step.explanation}</p></div></li>)}</ol></section>;
}
