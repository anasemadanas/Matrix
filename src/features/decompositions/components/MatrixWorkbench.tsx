import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MatrixInput } from '../../../shared/components/matrix/MatrixInput';
import { decompositionRegistry, matrixAnalysisRegistry } from '../../../core/decompositions/registry';
import type { DecompositionResult } from '../../../core/decompositions/types';
import type { MatrixAnalysisResult } from '../../../core/decompositions/analysis';
import type { Solution } from '../../../core/solutions/models/SolutionStep';
import { MatrixResultView } from './MatrixResultView';

const decompositionOptions = [
  ['decomposition.lu-no-pivot', 'LU without pivoting'], ['decomposition.lu-partial-pivot', 'LU with partial pivoting'],
  ['decomposition.qr-mgs', 'QR · Modified Gram-Schmidt'], ['decomposition.qr-householder', 'QR · Householder'],
  ['decomposition.cholesky', 'Cholesky'], ['decomposition.svd-jacobi', 'SVD · One-sided Jacobi'],
] as const;
const analysisOptions = [
  ['analysis.rank', 'Rank'], ['analysis.null-space', 'Null space'], ['analysis.column-space', 'Column space'],
  ['analysis.row-space', 'Row space'], ['analysis.norms', 'Matrix norms'], ['analysis.structure', 'Orthogonality & independence'], ['analysis.condition-number', 'Condition number'],
] as const;

export function MatrixWorkbench({ mode }: { readonly mode: 'decomposition' | 'analysis' }) {
  const options = mode === 'decomposition' ? decompositionOptions : analysisOptions; const [selected, setSelected] = useState<string>(options[0]![0]);
  const [matrix, setMatrix] = useState<readonly (readonly number[])[]>([[4, 2], [2, 3]]); const [inputError, setInputError] = useState(''); const [error, setError] = useState(''); const [result, setResult] = useState<DecompositionResult | MatrixAnalysisResult>(); const [solution, setSolution] = useState<Solution>({ steps: [] });
  const calculate = () => { try { if (inputError) throw new Error(inputError); const registry = mode === 'decomposition' ? decompositionRegistry : matrixAnalysisRegistry; const algorithm = registry.get(selected); if (!algorithm) throw new Error('Selected calculation is unavailable.'); const calculation = algorithm.execute({ matrix }); setResult(calculation.value); setSolution(calculation.solution); setError(''); } catch (cause) { setResult(undefined); setError(cause instanceof Error ? cause.message : 'Could not calculate this result.'); } };
  return <section className="matrix-workbench"><div className="workbench-controls"><label><span>{mode === 'decomposition' ? 'DECOMPOSITION' : 'ANALYSIS'}</span><select value={selected} onChange={(event) => { setSelected(event.target.value); setResult(undefined); }}>{options.map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label></div>
    <MatrixInput initialRows={2} initialColumns={2} initialValues={matrix.map((row) => row.map(String))} onChange={(values, errors) => { setMatrix(values.map((row) => row.map((value) => value.trim() === '' ? 0 : Number(value)))); setInputError(errors[0] ?? ''); }} />
    <button className="eigen-run-button" onClick={calculate}><ArrowRight size={15} /> Calculate</button>{error && <p className="eigen-error" role="alert">{error}</p>}{result && <MatrixResultView result={result} solution={solution} />}
  </section>;
}
