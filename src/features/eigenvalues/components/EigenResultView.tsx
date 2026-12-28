import type { EigenResult } from '../../../core/eigen/types';

function formatComplex(value: { readonly real: number; readonly imaginary: number }): string {
  const real = Math.abs(value.real) < 1e-10 ? 0 : value.real;
  const imaginary = Math.abs(value.imaginary) < 1e-10 ? 0 : value.imaginary;
  if (imaginary === 0) return real.toPrecision(8).replace(/\.0+$/, '');
  if (real === 0) return `${imaginary.toPrecision(8)}i`;
  return `${real.toPrecision(8)} ${imaginary < 0 ? '−' : '+'} ${Math.abs(imaginary).toPrecision(8)}i`;
}

function formatMatrix(matrix: readonly (readonly number[])[]): string {
  return matrix.map((row) => `[ ${row.map((value) => Number(value.toPrecision(6))).join('   ')} ]`).join('\n');
}

export function EigenResultView({ result }: { readonly result: EigenResult }) {
  const polynomial = result.characteristicPolynomial.map((coefficient, index) => {
    const power = result.characteristicPolynomial.length - 1 - index;
    return `${coefficient < 0 ? '− ' : index === 0 ? '' : '+ '}${Math.abs(coefficient).toPrecision(5)}${power === 0 ? '' : `λ${power === 1 ? '' : `^${power}`}`}`;
  }).join(' ');
  return <section className="eigen-result" aria-live="polite"><div className="eigen-result-heading"><div><span className="eyebrow">NUMERICAL EIGEN ANALYSIS</span><h2>Eigenvalues & eigenspaces</h2></div><span className="eigen-approximation">APPROXIMATE · {result.method === 'qr-iteration' ? `${result.iterations} QR ITERATION(S)` : 'CHARACTERISTIC ROOTS'}</span></div><div className="eigen-polynomial"><span className="eyebrow">CHARACTERISTIC POLYNOMIAL</span><code>p(λ) = {polynomial}</code></div><div className="eigen-pair-grid">{result.eigenpairs.map((pair, index) => <article className="eigen-pair-card" key={`${pair.value.real}-${pair.value.imaginary}-${index}`}><div className="eigen-lambda">λ<sub>{index + 1}</sub> = {formatComplex(pair.value)}</div><div className="eigen-multiplicities"><span>ALGEBRAIC <b>{pair.algebraicMultiplicity}</b></span><span>GEOMETRIC <b>{pair.geometricMultiplicity}</b></span></div><div className="eigen-eigenspace"><span className="eyebrow">EIGENSPACE BASIS</span>{pair.eigenvectors.length === 0 ? <p>No stable eigenvector basis found at this tolerance.</p> : pair.eigenvectors.map((vector, vectorIndex) => <code key={vectorIndex}>v{vectorIndex + 1} = ({vector.map(formatComplex).join(', ')})</code>)}</div></article>)}</div><div className="eigen-spectral-properties"><span>SUM OF EIGENVALUES <strong>{formatComplex(result.eigenvalueSum)}</strong></span><span>PRODUCT OF EIGENVALUES <strong>{formatComplex(result.eigenvalueProduct)}</strong></span><span>CONVERGENCE <strong>{result.converged ? 'Converged' : 'Approximate / limit reached'}</strong></span></div><section className={`diagonalization-card ${result.diagonalizationStatus}`}><span className="eyebrow">DIAGONALIZATION</span><h3>{result.diagonalizationStatus === 'diagonalizable' ? 'A = P D P⁻¹ verified' : result.diagonalizationStatus === 'not-diagonalizable' ? 'Matrix is not diagonalizable' : 'Complex diagonalization unsupported'}</h3><p>{result.diagonalizationExplanation}</p>{result.matrixP && result.diagonalD && result.inverseP && <div className="eigen-matrix-grid"><div><strong>P</strong><pre>{formatMatrix(result.matrixP)}</pre></div><div><strong>D</strong><pre>{formatMatrix(result.diagonalD)}</pre></div><div><strong>P⁻¹</strong><pre>{formatMatrix(result.inverseP)}</pre></div></div>}</section>{result.warnings.length > 0 && <div className="eigen-warnings"><span className="eyebrow">NUMERICAL NOTES</span>{result.warnings.map((warning, index) => <p key={index}>{warning}</p>)}</div>}<details className="eigen-steps"><summary>Show solution steps <span>{result.solution.steps.length} steps</span></summary><ol>{result.solution.steps.map((step) => <li key={step.number}><span>{String(step.number).padStart(2, '0')}</span><div><strong>{step.operation}</strong>{step.notation && <code>{step.notation}</code>}<p>{step.explanation}</p>{step.after && <pre>{formatMatrix(step.after)}</pre>}</div></li>)}</ol></details></section>;
}
