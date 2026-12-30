import { ArrowUpRight, Binary, Compass, FunctionSquare, Layers3, Network, ScanLine, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { navigationGroups } from '../../../shared/constants/features';

const icons = [ScanLine, Binary, Network, FunctionSquare, Layers3, Compass, Sparkles];

export function DashboardPage() {
  return <div className="dashboard-page">
    <section className="hero-card">
      <div className="hero-copy"><span className="eyebrow"><span className="live-dot" /> YOUR LINEAR ALGEBRA WORKSPACE</span><h1>Think clearly.<br /><em>Compute confidently.</em></h1><p>A focused workspace for exploring matrices, understanding methods, and building intuition for linear algebra.</p><Link className="primary-button" to="/operations">Explore matrix operations <ArrowUpRight size={16} /></Link></div>
      <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="matrix-display"><span>⎡</span><div>1&nbsp;&nbsp; 0&nbsp;&nbsp; 2<br />0&nbsp;&nbsp; 1&nbsp;&nbsp;−1<br />3&nbsp;&nbsp; 0&nbsp;&nbsp; 1</div><span>⎤</span></div><div className="art-label">A ∈ ℝ<sup>3×3</sup></div><div className="art-spark spark-one">✳</div><div className="art-spark spark-two">·</div></div>
      <div className="hero-index">01 <span /> 09</div>
    </section>
    <section className="section-heading"><div><span className="eyebrow">THE WORKSPACE</span><h2>Choose a mathematical tool</h2></div><span className="section-note">Seven connected areas.</span></section>
    <section className="feature-grid dashboard-category-grid">{navigationGroups.filter((group) => group.group !== 'General').map((section, index) => { const feature = section.items[0]!; const Icon = icons[index] ?? Binary; return <article className="feature-card dashboard-category-card" key={section.group}><Link to={feature.path} className="dashboard-category-main"><div className="feature-card-top"><span className="feature-icon"><Icon size={19} strokeWidth={1.7} /></span><span className="feature-number">{String(index + 1).padStart(2, '0')}</span></div><div className="feature-card-bottom"><h3>{section.group}</h3><p>{feature.description}</p><ArrowUpRight className="card-arrow" size={17} /></div></Link><div className="dashboard-quick-links">{section.items.slice(0, 4).map((item) => <Link to={item.path} key={item.path}>{item.label}</Link>)}{section.items.length > 4 && <span>+{section.items.length - 4} more</span>}</div></article>; })}</section>
    <div className="dashboard-foot"><span>MADE FOR THE WAY YOU THINK</span><span>QUICK ACCESS · MATHEMATICAL TOOLKIT</span></div>
  </div>;
}
