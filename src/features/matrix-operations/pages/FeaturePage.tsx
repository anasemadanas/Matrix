import { ArrowLeft, ArrowUpRight, CircleDashed } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { featureCatalog } from '../../../shared/constants/features';

export function FeaturePage() {
  const location = useLocation();
  const feature = featureCatalog.find((item) => item.path === location.pathname) ?? featureCatalog[1]!;
  const FeatureIcon = feature.icon;
  return <div className="feature-page"><Link className="back-link" to="/"><ArrowLeft size={15} /> All topics</Link><div className="feature-intro"><span className="feature-icon large"><FeatureIcon size={23} strokeWidth={1.6} /></span><span className="eyebrow">MATHEMATICS / {feature.label.toUpperCase()}</span><h1>{feature.label}</h1><p>{feature.intro}</p><span className="status-pill"><CircleDashed size={13} /> FOUNDATION IN PROGRESS</span></div><div className="feature-content-grid"><section className="feature-note"><span className="eyebrow">A SPACE TO EXPLORE</span><h2>Good mathematics starts with a clear picture.</h2><p>This workspace is ready for the tools and explanations that will help make each idea tangible. Interactive calculations and step-by-step solutions will arrive in a future phase.</p><Link to="/operations" className="text-link">Browse matrix operations <ArrowUpRight size={15} /></Link></section><aside className="feature-aside"><span className="eyebrow">IN THIS WORKSPACE</span><div className="aside-stat"><span className="aside-symbol">∑</span><div><strong>Step-by-step methods</strong><span>Coming in a future phase</span></div></div><div className="aside-stat"><span className="aside-symbol">↗</span><div><strong>Interactive exploration</strong><span>Coming in a future phase</span></div></div></aside></div></div>;
}
