import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { featureCatalog } from '../../../shared/constants/features';
import { MatrixInput } from '../../../shared/components/matrix/MatrixInput';
import { CalculationResultPanel, type CalculationView } from '../components/CalculationResultPanel';
import { calculatorRunners } from '../runners';
import { CalculatorInputGuide } from '../components/CalculatorInputGuide';

const determinantMethods = [['determinant.cofactor-expansion', 'Cofactor expansion'], ['determinant.row-reduction', 'Row reduction'], ['determinant.lu', 'LU decomposition']] as const;
const inverseMethods = [['inverse.gauss-jordan', 'Gauss-Jordan'], ['inverse.adjugate', 'Adjoint / adjugate'], ['inverse.lu', 'LU decomposition']] as const;
const rowMethods = [['row-reduction.ref', 'REF'], ['row-reduction.rref', 'RREF'], ['row-reduction.gaussian', 'Gaussian elimination'], ['row-reduction.gauss-jordan', 'Gauss-Jordan elimination']] as const;
const defaultA = [['1', '2'], ['3', '4']]; const defaultB = [['5', '6'], ['7', '8']];

export function CalculatorPage({ tool }: { readonly tool: string }) {
  const location = useLocation(); const exampleState = location.state as { matrixA?: readonly (readonly number[])[]; matrixB?: readonly (readonly number[])[]; fromLesson?: string; fromHistory?: string; method?: string } | null; const initialA = exampleState?.matrixA ?? defaultA.map((row) => row.map(Number)); const initialB = exampleState?.matrixB ?? defaultB.map((row) => row.map(Number)); const [matrixA, setMatrixA] = useState<readonly (readonly number[])[]>(initialA); const [matrixB, setMatrixB] = useState<readonly (readonly number[])[]>(initialB); const [errorA, setErrorA] = useState(''); const [errorB, setErrorB] = useState(''); const [error, setError] = useState(''); const [result, setResult] = useState<CalculationView>();
  const [exampleRevision, setExampleRevision] = useState(0);
  const [displayedExample, setDisplayedExample] = useState(() => ({ a: initialA.map((row) => row.map(String)), b: initialB.map((row) => row.map(String)) }));
  const methodOptions = tool === 'determinant' ? determinantMethods : tool === 'inverse' ? inverseMethods : tool === 'row-reduction' ? rowMethods : [];
  const [method, setMethod] = useState<string>(() => { const slug = location.pathname.split('/').at(-1); const rowMethod = slug === 'rref' ? 'row-reduction.rref' : slug === 'gaussian-elimination' ? 'row-reduction.gaussian' : slug === 'gauss-jordan' ? 'row-reduction.gauss-jordan' : 'row-reduction.ref'; const fallback = tool === 'row-reduction' ? rowMethod : methodOptions[0]?.[0] ?? ''; return exampleState?.method && (methodOptions.some(([id]) => id === exampleState.method) || exampleState.method === fallback) ? exampleState.method : fallback; });
  const binary = ['addition', 'subtraction', 'multiplication'].includes(tool);
  const pathTool = location.pathname.includes('/operations/') ? location.pathname.split('/').at(-1)! : tool;
  const title = featureCatalog.find((feature) => feature.path === location.pathname)?.label ?? tool;
  const loadExample = () => { const exampleA = defaultA.map((row) => row.map(Number)); const exampleB = defaultB.map((row) => row.map(Number)); const unchanged = JSON.stringify(matrixA) === JSON.stringify(exampleA) && (!binary || JSON.stringify(matrixB) === JSON.stringify(exampleB)); if (!unchanged && !window.confirm('Loading this example will replace the current matrix input. Continue?')) return; setMatrixA(exampleA); setMatrixB(exampleB); setDisplayedExample({ a: defaultA, b: defaultB }); setErrorA(''); setErrorB(''); setError(''); setResult(undefined); setExampleRevision((revision) => revision + 1); };
  const calculate = () => {
    try {
      if (errorA || (binary && errorB)) throw new Error(errorA || errorB);
      const runner = calculatorRunners[tool];
      if (!runner) throw new Error('This calculator is unavailable.');
      setResult({ ...runner({ tool, title, matrixA, matrixB, method }), operationId: `matrix.${tool}`, algorithmId: method || undefined });
      setError('');
    } catch (cause) { setResult(undefined); setError(cause instanceof Error ? cause.message : 'Calculation could not be completed.'); }
  };

  return <div className="calculator-page"><header className="calculator-heading"><span className="eyebrow">MATRIX WORKSPACE / {title.toUpperCase()}</span><h1>{title}</h1><p>Enter a matrix and run the mathematical operation. Calculations and recorded steps come from the existing core engine.</p>{exampleState?.fromLesson && <p className="calculator-example-origin">Example loaded from <a href={`/learn/${exampleState.fromLesson}`}>its lesson</a>.</p>}{exampleState?.fromHistory && <p className="calculator-example-origin">Inputs restored from local calculation history.</p>}{matrixA.length === 2 && matrixA.every((row) => row.length === 2) && ['determinant','inverse','multiplication'].includes(tool) && <Link className="calculator-example-origin" to="/visualizations" state={{ view: tool === 'determinant' ? 'determinant' : 'transform', matrix: matrixA }}>Visualize this 2×2 matrix</Link>}</header>{methodOptions.length > 0 && <label className="algorithm-select"><span>ALGORITHM</span><select value={method} onChange={(event) => { setMethod(event.target.value); setResult(undefined); }}>{methodOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>}<CalculatorInputGuide tool={tool} method={method} rowsA={matrixA.length} columnsA={matrixA[0]?.length ?? 0} rowsB={matrixB.length} columnsB={matrixB[0]?.length ?? 0} /><div className={`calculator-input-grid ${binary ? 'two-matrices' : ''}`}><MatrixInput key={`${pathTool}-A-${exampleState?.fromLesson ?? exampleState?.fromHistory ?? 'default'}-${exampleRevision}` } label="MATRIX A" initialRows={displayedExample.a.length} initialColumns={displayedExample.a[0]?.length ?? 2} initialValues={displayedExample.a} onChange={(values, errors) => { setMatrixA(values.map((row) => row.map((value) => value.trim() === '' ? 0 : Number(value)))); setErrorA(errors[0] ?? ''); setResult(undefined); }} />{binary && <MatrixInput key={`${pathTool}-B-${exampleState?.fromLesson ?? exampleState?.fromHistory ?? 'default'}-${exampleRevision}` } label="MATRIX B" initialRows={displayedExample.b.length} initialColumns={displayedExample.b[0]?.length ?? 2} initialValues={displayedExample.b} onChange={(values, errors) => { setMatrixB(values.map((row) => row.map((value) => value.trim() === '' ? 0 : Number(value)))); setErrorB(errors[0] ?? ''); setResult(undefined); }} />}</div><div className="calculator-input-actions"><button className="subtle-button" type="button" onClick={loadExample}>Try verified example</button><button className="calculator-run" onClick={calculate}><ArrowRight size={15} /> Calculate {title.toLowerCase()}</button></div>{error && <p className="calculator-error" role="alert">{error}</p>}{result && <CalculationResultPanel result={result} />}</div>;
}
