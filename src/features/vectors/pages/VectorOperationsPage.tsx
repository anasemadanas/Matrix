import { useNavigate, useLocation } from 'react-router-dom';
import { Box, GitBranch } from 'lucide-react';
import { BasicVectorCalculator } from '../components/BasicVectorCalculator';
import { VectorSpaceCalculator } from '../components/VectorSpaceCalculator';

export function VectorOperationsPage() {
  const path = useLocation().pathname; const navigate = useNavigate(); const section = path === '/vector-spaces' || path === '/linear-independence' ? 'space' : 'components';
  const title = path === '/vector-spaces' ? 'Vector spaces' : path === '/linear-independence' ? 'Linear independence' : 'Vector operations';
  return <div className="vector-workspace"><header className="vector-page-heading"><span className="eyebrow">MATHEMATICS / VECTOR MATHEMATICS</span><h1>{title === 'Vector operations' ? 'Vectors, made tangible.' : title}</h1><p>Calculate geometric relationships and explore the spaces vectors create.</p></header><nav className="vector-section-tabs" aria-label="Vector tools"><button className={section === 'components' ? 'selected' : ''} onClick={() => navigate('/vectors')}><Box size={16} /> Vector calculations</button><button className={section === 'space' ? 'selected' : ''} onClick={() => navigate('/vector-spaces')}><GitBranch size={16} /> Vector spaces & independence</button></nav>{section === 'components' ? <BasicVectorCalculator /> : <VectorSpaceCalculator />}<p className="vector-page-footnote">Calculations run locally in your browser. Row reduction uses the shared matrix engine with a default absolute tolerance of 10⁻¹⁰.</p></div>;
}
