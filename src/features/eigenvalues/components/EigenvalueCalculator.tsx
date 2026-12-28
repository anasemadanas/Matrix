import { useState } from 'react';
import { Activity, ArrowRight } from 'lucide-react';
import type { EigenResult } from '../../../core/eigen/types';
import { eigenvalueRegistry } from '../../../core/eigen/algorithms';
import { MatrixInput } from '../../../shared/components/matrix/MatrixInput';
import { EigenResultView } from './EigenResultView';

const initialMatrix = [[2, 1], [1, 2]];

export function EigenvalueCalculator() {
  const [dimension, setDimension] = useState(2);
  const [method, setMethod] = useState<'auto' | 'characteristic-polynomial' | 'qr-iteration'>('auto');
  const [matrix, setMatrix] = useState<readonly (readonly number[])[]>(initialMatrix);
  const [inputError, setInputError] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<EigenResult>();

  const changeDimension = (next: number) => {
    setDimension(next);
    setMatrix(Array.from({ length: next }, (_, row) => Array.from({ length: next }, (_, column) => row === column ? 2 : 0)));
    setResult(undefined);
  };
  const calculate = () => {
    try {
      if (inputError) throw new Error(inputError);
      const selectedMethod = method === 'auto' ? dimension <= 3 ? 'characteristic-roots' : 'qr-iteration' : method === 'characteristic-polynomial' ? 'characteristic-roots' : method;
      const algorithm = eigenvalueRegistry.get(`eigen.${selectedMethod}`);
      if (!algorithm) throw new Error('Selected eigenvalue method is unavailable.');
      const calculation = algorithm.execute({ matrix });
      if (calculation.value.kind !== 'eigenvalues') throw new Error('Selected method returned polynomial data instead of eigenvalues.');
      setResult(calculation.value);
      setError('');
    } catch (cause) { setResult(undefined); setError(cause instanceof Error ? cause.message : 'Could not calculate eigenvalues.'); }
  };

  return <section className="eigen-calculator"><div className="eigen-calculator-top"><div><span className="eyebrow">SPECTRAL ANALYSIS</span><h2>Find the invariant directions</h2><p>Eigenvalues are numerical approximations. Choose the characteristic polynomial for small matrices or shifted QR iteration.</p></div><span className="eigen-status"><Activity size={13} /> BROWSER COMPUTATION</span></div><div className="eigen-controls"><label><span>MATRIX SIZE</span><select value={dimension} onChange={(event) => changeDimension(Number(event.target.value))}>{[2, 3, 4, 5, 6].map((size) => <option key={size} value={size}>{size} × {size}</option>)}</select></label><label><span>METHOD</span><select value={method} onChange={(event) => { setMethod(event.target.value as typeof method); setResult(undefined); }}>{<><option value="auto">Automatic recommendation</option><option value="characteristic-polynomial">Characteristic roots (up to 3×3)</option><option value="qr-iteration">Shifted QR iteration</option></>}</select></label></div><MatrixInput key={dimension} initialRows={dimension} initialColumns={dimension} initialValues={Array.from({ length: dimension }, (_, row) => Array.from({ length: dimension }, (_, column) => String(matrix[row]?.[column] ?? (row === column ? 2 : 0))))} onChange={(values, errors) => { setMatrix(values.map((row) => row.map((value) => value.trim() === '' ? 0 : Number(value)))); setInputError(errors[0] ?? ''); }} /><button className="eigen-run-button" onClick={calculate}><ArrowRight size={15} /> Calculate spectrum</button>{error && <p className="eigen-error" role="alert">{error}</p>}{result && <EigenResultView result={result} />}</section>;
}
