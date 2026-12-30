import type { Matrix } from '../../../core/matrix/types/Matrix';
import type { Solution } from '../../../core/solutions/models/SolutionStep';
import { MatrixDisplay } from '../../../shared/components/matrix/MatrixDisplay';
import { SolutionViewer } from '../../../shared/components/solutions/SolutionViewer';
import { Link } from 'react-router-dom';
import { getCalculatorLesson } from '../coverage';

export interface CalculationView { readonly title: string; readonly value?: string | number; readonly matrix?: Matrix | null; readonly original?: Matrix; readonly solution: Solution; readonly explanation?: string; readonly warnings?: readonly string[]; readonly metadata?: readonly string[]; readonly operationId?: string; readonly algorithmId?: string; }

export function CalculationResultPanel({ result }: { readonly result: CalculationView }) {
  const lesson = getCalculatorLesson(result.algorithmId);
  return <section className="calculation-result-panel" aria-live="polite"><header><div><span className="eyebrow">RESULT · FLOATING-POINT</span><h2>{result.title}</h2></div>{result.value !== undefined && <strong className="calculation-scalar">{typeof result.value === 'number' && Number.isFinite(result.value) ? Number(result.value.toPrecision(10)) : result.value}</strong>}</header><p className="result-explanation">{result.explanation ?? 'Matrix calculator results use floating-point arithmetic; displayed values are approximations.'}</p>{lesson && <Link to={`/learn/${lesson}`}>Learn about {result.algorithmId?.split('.').at(-1)?.replaceAll('-', ' ')}</Link>}{result.metadata && <div className="calculation-metadata">{result.metadata.map((item) => <span key={item}>{item}</span>)}</div>}{result.matrix && <MatrixDisplay label="Result matrix" matrix={result.matrix} heatmap />}{result.warnings?.map((warning) => <p className="calculation-warning" role="status" key={warning}>{warning}</p>)}<SolutionViewer solution={result.solution} title="Mathematical solution" recordTitle={result.title} original={result.original} finalMatrix={result.matrix ?? undefined} finalValue={result.value} warnings={result.warnings} operationId={result.operationId} algorithmId={result.algorithmId} /></section>;
}
