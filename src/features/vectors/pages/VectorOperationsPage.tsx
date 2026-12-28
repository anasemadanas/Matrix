import { useState } from 'react';
import { Box, GitBranch } from 'lucide-react';
import { BasicVectorCalculator } from '../components/BasicVectorCalculator';
import { VectorSpaceCalculator } from '../components/VectorSpaceCalculator';

export function VectorOperationsPage() {
  const [section, setSection] = useState<'components' | 'space'>('components');
  return <div className="vector-workspace"><header className="vector-page-heading"><span className="eyebrow">MATHEMATICS / VECTOR OPERATIONS</span><h1>Vectors, made tangible.</h1><p>Calculate geometric relationships and explore the spaces vectors create.</p></header><nav className="vector-section-tabs" aria-label="Vector tools"><button className={section === 'components' ? 'selected' : ''} onClick={() => setSection('components')}><Box size={16} /> Vector calculations</button><button className={section === 'space' ? 'selected' : ''} onClick={() => setSection('space')}><GitBranch size={16} /> Vector spaces</button></nav>{section === 'components' ? <BasicVectorCalculator /> : <VectorSpaceCalculator />}<p className="vector-page-footnote">Calculations run locally in your browser. Row reduction uses the shared matrix engine with a default absolute tolerance of 10⁻¹⁰.</p></div>;
}
