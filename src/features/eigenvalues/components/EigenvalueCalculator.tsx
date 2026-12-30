import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, ArrowRight } from 'lucide-react';
import type { EigenResult } from '../../../core/eigen/types';
import { eigenvalueRegistry } from '../../../core/eigen/algorithms';
import { MatrixInput } from '../../../shared/components/matrix/MatrixInput';
import { EigenResultView } from './EigenResultView';
import { useMathAssistancePreference } from '../../../shared/mathInput/mathAssistanceContext';

const initialMatrix = [[2, 1], [1, 2]];

export function EigenvalueCalculator() {
  const lessonState = useLocation().state as { matrixA?: readonly (readonly number[])[] } | null;
  const lessonMatrix = lessonState?.matrixA;
  const validLessonMatrix = Array.isArray(lessonMatrix) && lessonMatrix.length > 0 && lessonMatrix.length <= 3 && lessonMatrix.every((row) => Array.isArray(row) && row.length === lessonMatrix.length && row.every(Number.isFinite));
  const startingMatrix = validLessonMatrix ? lessonMatrix : initialMatrix;
  const { mode: assistanceMode } = useMathAssistancePreference();
  const [dimension, setDimension] = useState(startingMatrix.length);
  const [method, setMethod] = useState<'auto' | 'characteristic-polynomial' | 'qr-iteration'>('auto');
  const [matrix, setMatrix] = useState<readonly (readonly number[])[]>(startingMatrix);
  const [rawMatrix, setRawMatrix] = useState<readonly (readonly string[])[]>(startingMatrix.map((row) => row.map(String)));
  const [exampleRevision, setExampleRevision] = useState(0);
  const [inputError, setInputError] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<EigenResult>();

  const changeDimension = (next: number) => {
    if (next === dimension) return;
    if (rawMatrix.some((row) => row.some((value) => value.trim())) && !window.confirm('Changing the matrix size will replace its entries. Continue?')) return;
    const values = Array.from({ length: next }, (_, row) => Array.from({ length: next }, (_, column) => row === column ? 2 : 0));
    setDimension(next);
    setMatrix(values);
    setRawMatrix(values.map((row) => row.map(String)));
    if (next > 3 && method === 'characteristic-polynomial') setMethod('auto');
    setExampleRevision((revision) => revision + 1);
    setResult(undefined);
  };
  const loadExample = () => { const values = initialMatrix.map((row) => row.map(String)); if (JSON.stringify(rawMatrix) !== JSON.stringify(values) && rawMatrix.some((row) => row.some((value) => value.trim())) && !window.confirm('Loading the example will replace the current matrix entries. Continue?')) return; setDimension(2); setMatrix(initialMatrix); setRawMatrix(values); setInputError(''); setError(''); setResult(undefined); setExampleRevision((revision) => revision + 1); };
  const calculate = () => {
    try {
      if (inputError) throw new Error(inputError);
      const selectedMethod = method === 'auto' ? matrix.length <= 3 ? 'characteristic-roots' : 'qr-iteration' : method === 'characteristic-polynomial' ? 'characteristic-roots' : method;
      const algorithm = eigenvalueRegistry.get(`eigen.${selectedMethod}`);
      if (!algorithm) throw new Error('Selected eigenvalue method is unavailable.');
      const calculation = algorithm.execute({ matrix });
      if (calculation.value.kind !== 'eigenvalues') throw new Error('Selected method returned polynomial data instead of eigenvalues.');
      setResult(calculation.value);
      setError('');
    } catch (cause) { setResult(undefined); setError(cause instanceof Error ? cause.message : 'Could not calculate eigenvalues.'); }
  };

  return <section className="eigen-calculator"><div className="eigen-calculator-top"><div><span className="eyebrow">SPECTRAL ANALYSIS</span><h2>Find the invariant directions</h2><p>Eigenvalues are numerical approximations. Choose the characteristic polynomial for small matrices or shifted QR iteration.</p></div><span className="eigen-status"><Activity size={13} /> BROWSER COMPUTATION</span></div><div className="eigen-controls"><label><span>MATRIX SIZE</span><input type="number" inputMode="numeric" min="1" step="1" value={dimension} onChange={(event) => changeDimension(Math.max(1, Math.floor(Number(event.target.value) || 1)))} /></label><label><span>METHOD</span><select value={method} onChange={(event) => { setMethod(event.target.value as typeof method); setResult(undefined); }}><option value="auto">Automatic recommendation</option><option value="characteristic-polynomial" disabled={matrix.length > 3}>Characteristic roots (up to 3×3)</option><option value="qr-iteration">Shifted QR iteration</option></select></label></div>{matrix.length !== matrix[0]?.length && <p className="calculator-error" role="status">Eigenvalue methods need a square matrix. A is {matrix.length}×{matrix[0]?.length ?? 0}.</p>}{assistanceMode === 'beginner' && <p className="system-method-description">{method === 'characteristic-polynomial' ? 'Characteristic roots solve the characteristic polynomial for square matrices up to 3×3.' : method === 'qr-iteration' ? 'Shifted QR iteration estimates eigenvalues numerically; convergence is not guaranteed for every input.' : 'Automatic mode uses characteristic roots through 3×3 and shifted QR for larger square matrices.'}</p>}<details className="calculator-input-guide"><summary>Method requirements and lesson</summary><p>Eigenvalues require a square matrix. Results use floating-point arithmetic; QR may report convergence limits.</p><Link to="/learn/eigenvalues">Read the eigenvalues lesson</Link></details><MatrixInput key={`${dimension}-${exampleRevision}`} initialRows={dimension} initialColumns={dimension} initialValues={rawMatrix} onChange={(values, errors) => { setRawMatrix(values); setMatrix(values.map((row) => row.map((value) => value.trim() === '' ? 0 : Number(value)))); setInputError(errors[0] ?? ''); setResult(undefined); }} /><div className="workspace-inline-actions"><button className="eigen-run-button" onClick={calculate}><ArrowRight size={15} /> Calculate spectrum</button><button type="button" className="subtle-button" onClick={loadExample}>Try verified example</button></div>{error && <p className="eigen-error" role="alert">{error}</p>}{result && <EigenResultView result={result} matrix={matrix} />}{dimension === 2 && <Link className="learn-action" to="/visualizations" state={{ view: 'eigen', matrix }}>Visualize these eigenvectors</Link>}</section>;
}
