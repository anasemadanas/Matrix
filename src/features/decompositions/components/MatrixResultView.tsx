import type { DecompositionResult } from '../../../core/decompositions/types';
import type { MatrixAnalysisResult } from '../../../core/decompositions/analysis';
import type { Matrix } from '../../../core/matrix/types/Matrix';
import type { Solution } from '../../../core/solutions/models/SolutionStep';

export function MatrixResultView({ result, solution }: { readonly result: DecompositionResult | MatrixAnalysisResult; readonly solution: Solution }) {
  const matrices: Array<[string, Matrix | undefined]> = result.kind === 'analysis'
    ? [['RREF', result.matrix], ['Basis columns / rows', result.basis]]
    : result.kind === 'lu' ? [['P', result.permutation], ['L', result.lower], ['U', result.upper]]
      : result.kind === 'qr' ? [['Q', result.q], ['R', result.r]]
        : result.kind === 'cholesky' ? [['L', result.lower]] : [['U', result.u], ['Σ', result.sigma], ['V', result.v]];
  return <section className="matrix-result-card"><header><div><span className="eyebrow">CALCULATION RESULT</span><h3>{result.kind === 'analysis' ? result.operation : result.kind === 'svd' ? 'Singular value decomposition' : result.kind.toUpperCase()}</h3></div>{result.kind === 'analysis' ? null : <span className={`result-badge ${result.success ? 'success' : 'warning'}`}>{result.success ? 'Verified' : 'Check warnings'}</span>}</header>
    <p>{result.explanation}</p>{result.kind === 'analysis' && result.rank !== undefined && <p><strong>Rank:</strong> {result.rank}{result.pivotColumns && <> · <strong>Pivot columns:</strong> {result.pivotColumns.map((value) => value + 1).join(', ') || 'none'}</>}{result.freeColumns && <> · <strong>Free columns:</strong> {result.freeColumns.map((value) => value + 1).join(', ') || 'none'}</>}</p>}
    {result.kind === 'svd' && <p><strong>Singular values:</strong> {result.singularValues.map((value) => value.toPrecision(6)).join(', ')} · <strong>Rank estimate:</strong> {result.rank} · <strong>Sweeps:</strong> {result.sweeps}</p>}
    {result.kind === 'analysis' && result.values && <div className="analysis-values">{Object.entries(result.values).map(([name, value]) => <div key={name}><span>{name}</span><strong>{typeof value === 'number' && !Number.isFinite(value) ? '∞' : String(value)}</strong></div>)}</div>}
    <div className="decomposition-matrices">{matrices.filter((entry): entry is [string, Matrix] => Boolean(entry[1])).map(([label, matrix]) => <MatrixDisplay key={label} label={label} matrix={matrix} />)}</div>
    {result.kind !== 'analysis' && result.warnings.map((warning) => <p className="matrix-analysis-warning" key={warning}>{warning}</p>)}
    {solution.steps.length > 0 && <details className="decomposition-steps"><summary>Show {solution.steps.length} solution step(s)</summary>{solution.steps.map((step) => <article key={step.number}><strong>{step.number}. {step.operation}</strong><p>{step.explanation} <code>{step.notation}</code></p>{step.after && <MatrixDisplay label={`After step ${step.number}`} matrix={step.after} />}</article>)}</details>}
  </section>;
}

export function MatrixDisplay({ label, matrix }: { readonly label: string; readonly matrix: Matrix }) {
  return <div className="result-matrix-display"><strong>{label}</strong><div className="matrix-grid-wrap"><div className="matrix-bracket left-bracket" /><table><tbody>{matrix.map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td key={columnIndex}>{Number(value.toPrecision(6))}</td>)}</tr>)}</tbody></table><div className="matrix-bracket right-bracket" /></div></div>;
}
