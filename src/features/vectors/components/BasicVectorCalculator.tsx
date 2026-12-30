import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Calculator } from 'lucide-react';
import type { AlgorithmResult } from '../../../core/algorithms/interfaces/MatrixAlgorithm';
import { vectorOperationRegistry } from '../../../core/vectors/operations/algorithms';
import type { VectorOperationOutput } from '../../../core/vectors/types/Vector';
import { VectorDimensionControl } from './VectorDimensionControl';
import { VectorInput } from './VectorInput';
import { parseVector, resizeVector } from './vectorInputUtils';
import { VectorResult } from './VectorResult';
import { MathInputAssistance } from '../../../shared/mathInput/MathInputAssistance';
import { isDecimalLiteral } from '../../../shared/mathInput/capabilities';
import { useMathAssistancePreference } from '../../../shared/mathInput/mathAssistanceContext';
import { verifiedVectorExamples } from '../examples';

const operations = [
  { id: 'vector.add', label: 'Addition', count: 2, category: 'Arithmetic' },
  { id: 'vector.subtract', label: 'Subtraction', count: 2, category: 'Arithmetic' },
  { id: 'vector.scale', label: 'Scalar multiplication', count: 1, category: 'Arithmetic' },
  { id: 'vector.dot', label: 'Dot product', count: 2, category: 'Products & geometry' },
  { id: 'vector.cross', label: 'Cross product (3D)', count: 2, category: 'Products & geometry' },
  { id: 'vector.magnitude', label: 'Magnitude / norm', count: 1, category: 'Products & geometry' },
  { id: 'vector.unit', label: 'Unit vector', count: 1, category: 'Products & geometry' },
  { id: 'vector.normalize', label: 'Normalization', count: 1, category: 'Products & geometry' },
  { id: 'vector.angle', label: 'Angle between vectors', count: 2, category: 'Products & geometry' },
  { id: 'vector.distance', label: 'Distance', count: 2, category: 'Products & geometry' },
  { id: 'vector.projection', label: 'Projection onto a vector', count: 2, category: 'Projection & orthogonality' },
  { id: 'vector.orthogonal-component', label: 'Orthogonal component', count: 2, category: 'Projection & orthogonality' },
  { id: 'vector.orthogonality', label: 'Orthogonality check', count: 2, category: 'Projection & orthogonality' },
];

export function BasicVectorCalculator() {
  const example = useLocation().state as { vectors?: readonly (readonly number[])[]; vectorOperation?: string } | null;
  const [operation, setOperation] = useState(example?.vectorOperation && operations.some((item) => item.id === example.vectorOperation) ? example.vectorOperation : operations[0]!.id);

  const initialVectors = example?.vectors?.map((vector) => vector.map(String)) ?? [['2', '-1', '3'], ['1', '4', '0']];
  const [dimension, setDimension] = useState(initialVectors[0]?.length ?? 3);
  const [vectors, setVectors] = useState<readonly (readonly string[])[]>(initialVectors);
  const [scalar, setScalar] = useState('2');
  const scalarInput = useRef<HTMLInputElement | null>(null);
  const [result, setResult] = useState<AlgorithmResult<VectorOperationOutput>>();
  const [error, setError] = useState('');
  const [exampleRevision, setExampleRevision] = useState(0);
  const { mode: assistanceMode } = useMathAssistancePreference();
  const selected = operations.find((item) => item.id === operation)!;
  const descriptions: Readonly<Record<string, { detail: string; lesson: string }>> = {
    'vector.add': { detail: 'Adds matching coordinates. Both vectors must have the same dimension.', lesson: 'introduction-to-vectors' },
    'vector.subtract': { detail: 'Subtracts matching coordinates. Both vectors must have the same dimension.', lesson: 'introduction-to-vectors' },
    'vector.scale': { detail: 'Multiplies each coordinate by one finite decimal scalar; scientific notation is accepted.', lesson: 'introduction-to-vectors' },
    'vector.dot': { detail: 'Returns one scalar from matching coordinates; both vectors must have the same dimension.', lesson: 'dot-product' },
    'vector.cross': { detail: 'Returns a perpendicular vector and is defined here only for two 3D vectors.', lesson: 'cross-product' },
    'vector.magnitude': { detail: 'Returns the Euclidean length of one vector.', lesson: 'vector-norms' },
    'vector.unit': { detail: 'Returns a unit length vector in the same direction; the input must be nonzero.', lesson: 'vector-norms' },
    'vector.normalize': { detail: 'Scales a nonzero vector to length one.', lesson: 'vector-norms' },
    'vector.angle': { detail: 'Returns the angle in radians and degrees; both vectors must be nonzero and have equal dimensions.', lesson: 'dot-product' },
    'vector.distance': { detail: 'Returns Euclidean distance between same-dimension vectors.', lesson: 'vector-norms' },
    'vector.projection': { detail: 'Projects Vector A onto nonzero Vector B: ((A·B)/(B·B))B.', lesson: 'projection' },
    'vector.orthogonal-component': { detail: 'Returns the part of Vector A perpendicular to nonzero Vector B.', lesson: 'projection' },
    'vector.orthogonality': { detail: 'Checks whether the dot product is zero within the configured numerical tolerance.', lesson: 'orthogonality' },
  };
  const help = descriptions[operation]!;

  const changeDimension = (nextDimension: number) => { setDimension(nextDimension); setVectors(vectors.map((vector) => resizeVector(vector, nextDimension))); setResult(undefined); };
  const loadExample = (nextOperation: string, nextVectors: readonly (readonly string[])[], nextScalar = '2') => { if (!operations.some((item) => item.id === nextOperation)) return; const nextDimension = nextVectors[0]?.length ?? 2; const completeVectors = nextVectors.length > 1 ? nextVectors : [nextVectors[0] ?? [], vectors[1]?.length === nextDimension ? vectors[1] : Array.from({ length: nextDimension }, () => '1')]; if (JSON.stringify(vectors) !== JSON.stringify(completeVectors) && vectors.some((vector) => vector.some((value) => value.trim())) && !window.confirm('Loading this example will replace current vectors. Continue?')) return; setDimension(nextDimension); setVectors(completeVectors); setOperation(nextOperation); setScalar(nextScalar); setResult(undefined); setError(''); setExampleRevision((value) => value + 1); };
  const loadSelectedOperationExample = () => { const example = verifiedVectorExamples[operation]; if (example) loadExample(example.operation, example.vectors.map((vector) => vector.map(String)), String(example.scalar ?? 2)); };
  const calculate = () => {
    try {
      const inputs = vectors.slice(0, selected.count).map((vector, index) => parseVector(vector, `Vector ${String.fromCharCode(65 + index)}`));
      if (operation === 'vector.scale' && !isDecimalLiteral(scalar)) throw new Error('Enter a finite integer, decimal, or scientific-notation scalar.');
      const calculation = vectorOperationRegistry.get(operation)?.execute({ vectors: inputs, scalar: scalar.trim() === '' ? Number.NaN : Number(scalar) });
      if (!calculation) throw new Error('Selected operation is unavailable.');
      setResult(calculation);
      setError('');
    } catch (cause) { setResult(undefined); setError(cause instanceof Error ? cause.message : 'Could not calculate this operation.'); }
  };

  return <section className="vector-panel"><div className="vector-panel-heading"><div><span className="eyebrow">COMPONENT CALCULATOR</span><h2>Work with vectors</h2><p>Choose an operation and enter vectors in any dimension.</p></div><VectorDimensionControl value={dimension} onChange={changeDimension} /></div><label className="vector-operation-select"><span>OPERATION</span><select value={operation} onChange={(event) => { setOperation(event.target.value); setResult(undefined); setError(''); }}>{['Arithmetic', 'Products & geometry', 'Projection & orthogonality'].map((category) => <optgroup label={category} key={category}>{operations.filter((item) => item.category === category).map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</optgroup>)}</select></label>{assistanceMode === 'beginner' && <p className="vector-help">{selected.label}: {help.detail} Inputs use finite decimal/scientific numbers and results are floating-point approximations.</p>}<details className="calculator-input-guide"><summary>Operation requirements and lesson</summary><p>{help.detail} Enter {selected.count === 1 ? 'one vector' : 'two vectors'} with {operation === 'vector.cross' ? '3 coordinates each' : 'matching coordinate counts where the operation compares vectors'}. Results use floating-point arithmetic.</p><Link to={`/learn/${help.lesson}`}>Read the related lesson</Link></details><div className="calculator-input-actions"><button type="button" className="subtle-button" onClick={() => { const example = verifiedVectorExamples['vector.projection']!; void loadExample(example.operation, example.vectors.map((vector) => vector.map(String)), String(example.scalar ?? 2)); }}>Try verified example</button><button type="button" className="subtle-button" onClick={loadSelectedOperationExample}>Load example for selected operation</button></div><div className="vector-input-row">{vectors.slice(0, selected.count).map((vector, index) => <VectorInput key={`${index}-${exampleRevision}`} label={`Vector ${String.fromCharCode(65 + index)}`} values={vector} onChange={(next) => { const updated = [...vectors]; updated[index] = next; setVectors(updated); setResult(undefined); }} />)}{operation === 'vector.scale' && <label className="vector-scalar"><span>SCALAR</span><input ref={scalarInput} type="text" inputMode="decimal" value={scalar} onFocus={(event) => { scalarInput.current = event.currentTarget; }} onChange={(event) => { setScalar(event.target.value); setResult(undefined); }} /></label>}</div>{operation === 'vector.scale' && <MathInputAssistance context="decimal" activeInput={scalarInput} onInsert={(value) => { setScalar(value); setResult(undefined); }} />}<button className="vector-run-button" onClick={calculate}><Calculator size={15} /> Calculate <ArrowRight size={15} /></button>{error && <p className="vector-error" role="alert">{error}</p>}{result && <VectorResult result={result.value} solution={result.solution} explanation={help.detail} lesson={help.lesson} />}{dimension === 2 && <Link className="learn-action" to="/visualizations" state={{ view:'vectors', vectors:vectors.slice(0,selected.count).map((vector)=>vector.map(Number)), operation, scalar:Number(scalar) }}>Visualize these vectors</Link>}</section>;
}
