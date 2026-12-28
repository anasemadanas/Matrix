import { useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import type { AlgorithmResult } from '../../../core/algorithms/interfaces/MatrixAlgorithm';
import { vectorOperationRegistry } from '../../../core/vectors/operations/algorithms';
import type { VectorOperationOutput } from '../../../core/vectors/types/Vector';
import { VectorDimensionControl } from './VectorDimensionControl';
import { VectorInput } from './VectorInput';
import { parseVector, resizeVector } from './vectorInputUtils';
import { VectorResult } from './VectorResult';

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
  const [operation, setOperation] = useState(operations[0]!.id);
  const [dimension, setDimension] = useState(3);
  const [vectors, setVectors] = useState<readonly (readonly string[])[]>([['2', '-1', '3'], ['1', '4', '0']]);
  const [scalar, setScalar] = useState('2');
  const [result, setResult] = useState<AlgorithmResult<VectorOperationOutput>>();
  const [error, setError] = useState('');
  const selected = operations.find((item) => item.id === operation)!;

  const changeDimension = (nextDimension: number) => { setDimension(nextDimension); setVectors(vectors.map((vector) => resizeVector(vector, nextDimension))); setResult(undefined); };
  const calculate = () => {
    try {
      const inputs = vectors.slice(0, selected.count).map((vector, index) => parseVector(vector, `Vector ${String.fromCharCode(65 + index)}`));
      const calculation = vectorOperationRegistry.get(operation)?.execute({ vectors: inputs, scalar: scalar.trim() === '' ? Number.NaN : Number(scalar) });
      if (!calculation) throw new Error('Selected operation is unavailable.');
      setResult(calculation);
      setError('');
    } catch (cause) { setResult(undefined); setError(cause instanceof Error ? cause.message : 'Could not calculate this operation.'); }
  };

  return <section className="vector-panel"><div className="vector-panel-heading"><div><span className="eyebrow">COMPONENT CALCULATOR</span><h2>Work with vectors</h2><p>Choose an operation and enter vectors in any dimension.</p></div><VectorDimensionControl value={dimension} onChange={changeDimension} /></div><label className="vector-operation-select"><span>OPERATION</span><select value={operation} onChange={(event) => { setOperation(event.target.value); setResult(undefined); setError(''); }}>{['Arithmetic', 'Products & geometry', 'Projection & orthogonality'].map((category) => <optgroup label={category} key={category}>{operations.filter((item) => item.category === category).map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</optgroup>)}</select></label><div className="vector-input-row">{vectors.slice(0, selected.count).map((vector, index) => <VectorInput key={index} label={`Vector ${String.fromCharCode(65 + index)}`} values={vector} onChange={(next) => { const updated = [...vectors]; updated[index] = next; setVectors(updated); }} />)}{operation === 'vector.scale' && <label className="vector-scalar"><span>SCALAR</span><input type="text" inputMode="decimal" value={scalar} onChange={(event) => setScalar(event.target.value)} /></label>}</div><button className="vector-run-button" onClick={calculate}><Calculator size={15} /> Calculate <ArrowRight size={15} /></button>{error && <p className="vector-error" role="alert">{error}</p>}{result && <VectorResult result={result.value} solution={result.solution} />}</section>;
}
