import { EigenvalueCalculator } from '../components/EigenvalueCalculator';
import { useLocation } from 'react-router-dom';

export function EigenvaluesPage() {
  const path = useLocation().pathname; const title = path === '/eigenvectors' ? 'Eigenvectors & eigenspaces' : path === '/diagonalization' ? 'Diagonalization' : 'Eigenvalues';
  return <div className="eigen-page"><header className="eigen-page-heading"><span className="eyebrow">MATHEMATICS / SPECTRAL THEORY</span><h1>{path === '/eigenvalues' ? 'See the directions a matrix keeps.' : title}</h1><p>Explore eigenvalues, eigenspaces, and when a transformation can be diagonalized.</p></header><EigenvalueCalculator /><p className="eigen-page-footnote">Results are floating-point approximations. Real diagonalization is verified independently; complex eigenpairs are supported, while complex P D P⁻¹ construction is not yet available.</p></div>;
}
