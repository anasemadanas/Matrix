import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MatrixInput } from '../../../shared/components/matrix/MatrixInput';
import { decompositionRegistry, matrixAnalysisRegistry } from '../../../core/decompositions/registry';
import type { DecompositionResult } from '../../../core/decompositions/types';
import type { MatrixAnalysisResult } from '../../../core/decompositions/analysis';
import type { Solution } from '../../../core/solutions/models/SolutionStep';
import { MatrixResultView } from './MatrixResultView';
import { startWorkerCalculation, type WorkerCalculationTask } from '../../performance/workers/client';
import type { WorkerProgress } from '../../performance/workers/runWorkerCalculation';
import { useMathAssistancePreference } from '../../../shared/mathInput/mathAssistanceContext';

const decompositionOptions = [
  ['decomposition.lu-no-pivot', 'LU without pivoting'], ['decomposition.lu-partial-pivot', 'LU with partial pivoting'],
  ['decomposition.qr-mgs', 'QR · Modified Gram-Schmidt'], ['decomposition.qr-householder', 'QR · Householder'],
  ['decomposition.cholesky', 'Cholesky'], ['decomposition.svd-jacobi', 'SVD · One-sided Jacobi'],
] as const;
const analysisOptions = [
  ['analysis.rank', 'Rank'], ['analysis.null-space', 'Null space'], ['analysis.column-space', 'Column space'],
  ['analysis.row-space', 'Row space'], ['analysis.norms', 'Matrix norms'], ['analysis.structure', 'Orthogonality & independence'], ['analysis.condition-number', 'Condition number'],
] as const;
const methodLessons: Readonly<Record<string, string>> = {
  'decomposition.lu-no-pivot': 'lu-decomposition', 'decomposition.lu-partial-pivot': 'lu-decomposition',
  'decomposition.qr-mgs': 'qr-decomposition', 'decomposition.qr-householder': 'qr-decomposition',
  'decomposition.cholesky': 'cholesky-decomposition', 'decomposition.svd-jacobi': 'singular-value-decomposition',
  'analysis.rank': 'matrix-rank', 'analysis.null-space': 'null-space', 'analysis.column-space': 'column-space',
  'analysis.row-space': 'row-space', 'analysis.norms': 'matrix-norms', 'analysis.structure': 'linear-independence',
  'analysis.condition-number': 'condition-number',
};
const positiveDefiniteExample = [[4, 2], [2, 3]] as const;
const rectangularExample = [[1, 2], [3, 4], [5, 6]] as const;
const rankDeficientExample = [[1, 2], [2, 4], [3, 6]] as const;

function verifiedExampleFor(algorithmId: string): readonly (readonly number[])[] {
  if (algorithmId === 'decomposition.qr-mgs' || algorithmId === 'decomposition.qr-householder' || algorithmId === 'decomposition.svd-jacobi') return rectangularExample;
  if (['analysis.rank', 'analysis.null-space', 'analysis.column-space', 'analysis.row-space', 'analysis.structure'].includes(algorithmId)) return rankDeficientExample;
  return positiveDefiniteExample;
}

export function MatrixWorkbench({ mode, initialSelection }: { readonly mode: 'decomposition' | 'analysis'; readonly initialSelection?: string }) {
  const lessonState = useLocation().state as { matrixA?: readonly (readonly number[])[] } | null;
  const lessonMatrix = lessonState?.matrixA;
  const validLessonMatrix = Array.isArray(lessonMatrix) && lessonMatrix.length > 0 && lessonMatrix.length <= 32 && lessonMatrix.every((row) => Array.isArray(row) && row.length > 0 && row.length <= 32 && row.length === lessonMatrix[0]?.length && row.every(Number.isFinite));
  const startingMatrix = validLessonMatrix ? lessonMatrix : [[4, 2], [2, 3]];
  const { mode: assistanceMode } = useMathAssistancePreference();
  const options = mode === 'decomposition' ? decompositionOptions : analysisOptions; const [selected, setSelected] = useState<string>(initialSelection ?? options[0]![0]);
  const [matrix, setMatrix] = useState<readonly (readonly number[])[]>(startingMatrix); const [inputError, setInputError] = useState(''); const [error, setError] = useState(''); const [result, setResult] = useState<DecompositionResult | MatrixAnalysisResult>(); const [solution, setSolution] = useState<Solution>({ steps: [] });
  const [rawMatrix, setRawMatrix] = useState<readonly (readonly string[])[]>(startingMatrix.map((row) => row.map(String))); const [exampleRevision, setExampleRevision] = useState(0);
  const activeWorker = useRef<WorkerCalculationTask | undefined>(undefined); const requestNumber = useRef(0); const [calculating, setCalculating] = useState(false); const [progress, setProgress] = useState<WorkerProgress>();
  useEffect(() => () => { requestNumber.current += 1; activeWorker.current?.cancel(); activeWorker.current = undefined; }, []);
  const invalidatePending = () => { requestNumber.current += 1; activeWorker.current?.cancel(); activeWorker.current = undefined; setCalculating(false); setProgress(undefined); };
  const cancel = () => { invalidatePending(); setError('Calculation cancelled.'); };
  const loadExample = () => { const numericExample = verifiedExampleFor(selected); const example = numericExample.map((row) => row.map(String)); if (JSON.stringify(rawMatrix) !== JSON.stringify(example) && rawMatrix.some((row) => row.some((value) => value.trim())) && !window.confirm('Loading the example will replace the current matrix entries. Continue?')) return; invalidatePending(); setMatrix(numericExample); setRawMatrix(example); setInputError(''); setError(''); setResult(undefined); setExampleRevision((revision) => revision + 1); };
  const algorithm = (mode === 'decomposition' ? decompositionRegistry : matrixAnalysisRegistry).get(selected);
  const squareRequired = selected.startsWith('decomposition.lu-') || selected === 'decomposition.cholesky';
  const requirement = selected === 'decomposition.cholesky' ? 'Requires a square, symmetric positive-definite matrix; returns L with A ≈ LLᵀ.' : selected === 'decomposition.lu-no-pivot' ? 'Requires a square matrix with usable leading pivots; returns A ≈ LU.' : selected === 'decomposition.lu-partial-pivot' ? 'Requires a square matrix; row pivoting produces PA ≈ LU and may still report failure for a singular input.' : selected === 'decomposition.svd-jacobi' ? 'Accepts rectangular matrices up to 32×32; verification requires convergence and a small reconstruction residual.' : 'Accepts rectangular matrices; numerical results are approximate and may be unverified for ill-conditioned input.';
  const calculate = async () => {
    const thisRequest = ++requestNumber.current; activeWorker.current?.cancel(); activeWorker.current = undefined; setResult(undefined); setProgress(undefined); setError('');
    try {
      if (inputError) throw new Error(inputError);
      if (mode === 'decomposition' && selected === 'decomposition.svd-jacobi' && (matrix.length > 32 || (matrix[0]?.length ?? 0) > 32)) throw new RangeError('SVD is limited to 32 rows and 32 columns in the interactive workspace. Reduce the matrix dimensions and retry.');
      if (mode === 'decomposition' && selected === 'decomposition.svd-jacobi' && matrix.length * (matrix[0]?.length ?? 0) >= 1024) {
        setCalculating(true);
        const task = startWorkerCalculation({ operation: 'svd', matrix }, (message) => { if (requestNumber.current === thisRequest) setProgress(message); });
        activeWorker.current = task;
        const value = await task.promise;
        if (requestNumber.current !== thisRequest) return;
        if (!value || typeof value !== 'object' || !('kind' in value) || value.kind !== 'svd') throw new Error('The worker returned an incompatible SVD result.');
        setResult(value); setSolution(value.solution); setCalculating(false); setProgress(undefined); activeWorker.current = undefined; return;
      }
      const registry = mode === 'decomposition' ? decompositionRegistry : matrixAnalysisRegistry; const algorithm = registry.get(selected); if (!algorithm) throw new Error('Selected calculation is unavailable.'); const calculation = algorithm.execute({ matrix });
      if (requestNumber.current !== thisRequest) return;
      setResult(calculation.value); setSolution(calculation.solution);
    } catch (cause) {
      if (requestNumber.current !== thisRequest) return;
      if (cause instanceof DOMException && cause.name === 'AbortError') return;
      setResult(undefined); setError(cause instanceof Error ? cause.message : 'Could not calculate this result.');
    } finally { if (requestNumber.current === thisRequest) { setCalculating(false); activeWorker.current = undefined; } }
  };
  return <section className="matrix-workbench"><div className="workbench-controls"><label><span>{mode === 'decomposition' ? 'DECOMPOSITION' : 'ANALYSIS'}</span><select value={selected} onChange={(event) => { invalidatePending(); setSelected(event.target.value); setResult(undefined); }}>{options.map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label></div>
    {squareRequired && matrix.length !== matrix[0]?.length && <p className="calculator-error" role="status">This method needs a square matrix. A is {matrix.length}×{matrix[0]?.length ?? 0}; adjust its rows or columns.</p>}
    {assistanceMode === 'beginner' && <p className="system-method-description">{algorithm?.descriptor.description} {requirement}</p>}
    <details className="calculator-input-guide"><summary>Method requirements and lesson</summary><p>{requirement}</p><Link to={`/learn/${methodLessons[selected]}`}>Read the related lesson</Link></details>
    <MatrixInput key={exampleRevision} initialRows={rawMatrix.length} initialColumns={rawMatrix[0]?.length ?? 2} initialValues={rawMatrix} onChange={(values, errors) => { invalidatePending(); setRawMatrix(values); setMatrix(values.map((row) => row.map((value) => value.trim() === '' ? 0 : Number(value)))); setInputError(errors[0] ?? ''); setResult(undefined); }} />
    <div className="workspace-inline-actions"><button className="eigen-run-button" onClick={() => void calculate()} disabled={calculating}><ArrowRight size={15} /> {calculating ? 'Calculating…' : 'Calculate'}</button><button type="button" className="subtle-button" onClick={loadExample}>Try verified example</button>{calculating && <button className="subtle-button" onClick={cancel}>Cancel calculation</button>}</div>{calculating && <div className="worker-progress" role="status">{progress ? <><span>{progress.stage}: sweep {progress.completed} of {progress.total}</span><progress aria-label="SVD iteration progress" max={progress.total} value={progress.completed} /></> : <span>Starting background calculation…</span>}</div>}{error && <p className="eigen-error" role="alert">{error}</p>}{result && <MatrixResultView result={result} solution={solution} />}{mode === 'decomposition' && <Link className="learn-action" to="/visualizations" state={{ view: selected === 'decomposition.svd-jacobi' ? 'svd' : selected.startsWith('decomposition.qr-') ? 'qr' : 'transform', matrix }}>Visualize this decomposition</Link>}
  </section>;
}
