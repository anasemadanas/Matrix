import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Activity, ArrowUpRight, Command, Menu, Moon, Sun, X } from 'lucide-react';
import { featureCatalog } from '../../shared/constants/features';

export function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('matrix-theme') === 'dark');
  const location = useLocation();
  const current = featureCatalog.find((feature) => feature.path === location.pathname) ?? featureCatalog[0]!;
  const toggleTheme = () => { const next = !dark; setDark(next); localStorage.setItem('matrix-theme', next ? 'dark' : 'light'); document.documentElement.dataset.theme = next ? 'dark' : 'light'; };
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <NavLink to="/" className="brand" onClick={() => setMenuOpen(false)}><span className="brand-mark"><span>m</span><i /><b /></span><span className="brand-type">matrix<span> / workspace</span></span></NavLink>
      <div className="sidebar-label">WORKSPACE</div><nav className="side-nav" aria-label="Main navigation">{featureCatalog.map((feature, index) => <NavLink key={feature.path} to={feature.path} end={feature.path === '/'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${index === 0 ? 'overview-link' : ''}`}><feature.icon size={17} strokeWidth={1.8} /><span>{feature.label}</span>{index === 0 && <span className="nav-key">⌘ 1</span>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-prompt"><div className="prompt-icon"><Command size={15} /></div><div><strong>Built for deep work</strong><span>Tools for clear thinking.</span></div><ArrowUpRight size={15} /></div><div className="sidebar-credit"><span>AN EXPLORATION OF LINEAR ALGEBRA</span><span>VERSION 0.1.0 <i /> BROWSER ONLY</span></div></div>
    </aside>
    {menuOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <main className="main-area"><header className="topbar"><div className="breadcrumb"><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button><span className="crumb-muted">SPACE</span><span className="crumb-slash">/</span><span>{current.label}</span></div><div className="topbar-actions"><span className="availability"><span /> ALL SYSTEMS READY</span><button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle color theme" title="Toggle color theme">{dark ? <Sun size={16} /> : <Moon size={16} />}</button><div className="avatar">M</div></div></header><div className="page-content"><Outlet /></div><footer className="app-footer"><span><Activity size={13} /> MATRIX WORKSPACE <i /> MADE TO MAKE THE ABSTRACT VISIBLE</span><span>BUILD YOUR INTUITION, ONE STEP AT A TIME <b>↗</b></span></footer></main>
  </div>;
}
