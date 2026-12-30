import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import type { AlgorithmResult } from '../../../core/algorithms/interfaces/MatrixAlgorithm';
import { vectorSpaceRegistry } from '../../../core/vectors/space/algorithms';
import type { VectorSpaceResult } from '../../../core/vectors/space/types';
import { VectorDimensionControl } from './VectorDimensionControl';
import { VectorInput } from './VectorInput';
import { parseVector, resizeVector } from './vectorInputUtils';
import { VectorSpaceResult as VectorSpaceResultView } from './VectorSpaceResult';

const calculations = [
  { id: 'vector-space.independence', label: 'Linear independence', description: 'Compare rank with vector count.' },
  { id: 'vector-space.dependence', label: 'Linear dependence', description: 'Identify redundant vectors.' },
  { id: 'vector-space.span', label: 'Span', description: 'Find the generated subspace and its dimension.' },
  { id: 'vector-space.basis', label: 'Basis', description: 'Select pivot vectors that span the same space.' },
  { id: 'vector-space.dimension', label: 'Dimension', description: 'Calculate the dimension from matrix rank.' },
  { id: 'vector-space.coordinates', label: 'Coordinates in a basis', description: 'Solve for coefficients of a target vector.' },
];

export function VectorSpaceCalculator() {
  const [calculation, setCalculation] = useState(calculations[0]!.id);
  const [dimension, setDimension] = useState(3);
  const [vectors, setVectors] = useState<readonly (readonly string[])[]>([['1', '0', '1'], ['0', '1', '1']]);
  const [target, setTarget] = useState<readonly string[]>(['2', '3', '5']);
  const [result, setResult] = useState<AlgorithmResult<VectorSpaceResult>>();
  const [error, setError] = useState('');
  const selected = calculations.find((item) => item.id === calculation)!;
  const needsTarget = calculation === 'vector-space.coordinates';
  const [exampleRevision, setExampleRevision] = useState(0);

  const updateDimension = (next: number) => { setDimension(next); setVectors(vectors.map((vector) => resizeVector(vector, next))); setTarget(resizeVector(target, next)); setResult(undefined); };
  const loadExample = () => { const nextVectors = [['1', '0', '1'], ['0', '1', '1']]; const nextTarget = ['2', '3', '5']; const changed = JSON.stringify(vectors) !== JSON.stringify(nextVectors) || JSON.stringify(target) !== JSON.stringify(nextTarget); if (changed && vectors.some((vector) => vector.some((value) => value.trim())) && !window.confirm('Loading this example will replace current vectors. Continue?')) return; setDimension(3); setVectors(nextVectors); setTarget(nextTarget); setResult(undefined); setError(''); setExampleRevision((value) => value + 1); };
  const run = () => {
    try {
      const input = { vectors: vectors.map((vector, index) => parseVector(vector, `Basis vector ${index + 1}`)), ...(needsTarget ? { target: parseVector(target, 'Target vector') } : {}) };
      const value = vectorSpaceRegistry.get(calculation)?.execute(input);
      if (!value) throw new Error('Selected vector-space calculation is unavailable.');
      setResult(value);
      setError('');
    } catch (cause) { setResult(undefined); setError(cause instanceof Error ? cause.message : 'Could not analyze this vector space.'); }
  };

  const lessons: Readonly<Record<string, string>> = { 'vector-space.independence': 'linear-independence', 'vector-space.dependence': 'linear-independence', 'vector-space.span': 'span', 'vector-space.basis': 'basis-and-dimension', 'vector-space.dimension': 'basis-and-dimension', 'vector-space.coordinates': 'basis-and-dimension' };
  return <section className="vector-panel"><div className="vector-panel-heading"><div><span className="eyebrow">VECTOR SPACE</span><h2>Explore structure</h2><p>Use rank and pivot columns to reveal independence, span, and coordinates.</p></div><VectorDimensionControl value={dimension} onChange={updateDimension} /></div><label className="vector-operation-select"><span>ANALYSIS</span><select value={calculation} onChange={(event) => { setCalculation(event.target.value); setResult(undefined); setError(''); }}>{calculations.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label><p className="vector-help">{selected.description} Vectors are placed as columns in a matrix and reduced with the shared RREF algorithm.</p><details className="calculator-input-guide"><summary>Analysis requirements and lesson</summary><p>{selected.description} Enter vectors of the same ambient dimension; coordinates analysis also needs a target vector in that dimension. Blank vector entries are invalid. Computation uses floating-point RREF and rank tolerance.</p><Link to={`/learn/${lessons[calculation]}`}>Read the related lesson</Link></details><button key={exampleRevision} type="button" className="subtle-button" onClick={loadExample}>Try verified example</button><div className="vector-space-inputs">{vectors.map((vector, index) => <div className="vector-space-input-row" key={index}><VectorInput label={`v${index + 1}`} values={vector} onChange={(next) => { const updated = [...vectors]; updated[index] = next; setVectors(updated); }} />{vectors.length > 1 && <button className="vector-icon-button" aria-label={`Remove vector ${index + 1}`} onClick={() => setVectors(vectors.filter((_, vectorIndex) => vectorIndex !== index))}><Trash2 size={14} /></button>}</div>)}<button className="vector-add-button" onClick={() => setVectors([...vectors, Array.from({ length: dimension }, () => '')])}><Plus size={14} /> Add vector</button>{needsTarget && <VectorInput label="Target vector" values={target} onChange={setTarget} />}</div><button className="vector-run-button" onClick={run}><ArrowRight size={15} /> Analyze vector space</button>{error && <p className="vector-error" role="alert">{error}</p>}{result && <VectorSpaceResultView result={result.value} solution={result.solution} />}{dimension === 2 && vectors.length === 2 && <Link className="learn-action" to="/visualizations" state={{ view: 'spaces', vectors: vectors.map((vector)=>vector.map(Number)) }}>Visualize this span and basis</Link>}</section>;
}
