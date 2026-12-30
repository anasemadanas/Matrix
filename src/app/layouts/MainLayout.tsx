import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Activity, ArrowUpRight, Command, Menu, Moon, Sun, X } from 'lucide-react';
import { featureCatalog, navigationGroups } from '../../shared/constants/features';
import { RouteMetadata } from '../../shared/seo/RouteMetadata';
import { MathAssistancePreferenceProvider } from '../../shared/mathInput/MathAssistancePreference';
import { useMathAssistancePreference } from '../../shared/mathInput/mathAssistanceContext';

export function MainLayout() {
  return <MathAssistancePreferenceProvider><MainLayoutContent /></MathAssistancePreferenceProvider>;
}

function MainLayoutContent() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('matrix-theme') === 'dark');
  const assistance = useMathAssistancePreference();
  const location = useLocation();
  const current = featureCatalog.find((feature) => feature.path === location.pathname) ?? (location.pathname === '/decomposition' ? featureCatalog.find((feature) => feature.group === 'Decomposition') : undefined) ?? (location.pathname === '/analysis' ? featureCatalog.find((feature) => feature.group === 'Advanced Analysis') : undefined) ?? featureCatalog[0]!;
  const [openGroups, setOpenGroups] = useState<string[]>(['General']);
  const toggleTheme = () => { const next = !dark; setDark(next); localStorage.setItem('matrix-theme', next ? 'dark' : 'light'); document.documentElement.dataset.theme = next ? 'dark' : 'light'; };
  return <div className="app-shell"><RouteMetadata />
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand-row"><NavLink to="/" className="brand" onClick={() => setMenuOpen(false)}><span className="brand-mark"><span>m</span><i /><b /></span><span className="brand-type">matrix<span> / workspace</span></span></NavLink>{menuOpen && <button className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={18} /></button>}</div>
      <nav className="side-nav grouped-side-nav" aria-label="Main navigation">{navigationGroups.map((section) => { const expanded = openGroups.includes(section.group) || current.group === section.group; return <section className="nav-group" key={section.group}><button className="nav-group-toggle" aria-expanded={expanded} onClick={() => setOpenGroups((groups) => groups.includes(section.group) ? groups.filter((item) => item !== section.group) : [...groups, section.group])}><span>{section.group}</span><span aria-hidden="true">{expanded ? '−' : '+'}</span></button>{expanded && <div className="nav-group-items">{section.items.map((feature) => <NavLink key={feature.path} to={feature.path} end={feature.path === '/'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><feature.icon size={15} strokeWidth={1.8} /><span>{feature.label}</span></NavLink>)}</div>}</section>; })}</nav>
      <div className="sidebar-bottom"><div className="sidebar-prompt"><div className="prompt-icon"><Command size={15} /></div><div><strong>Built for deep work</strong><span>Tools for clear thinking.</span></div><ArrowUpRight size={15} /></div><div className="sidebar-credit"><span>AN EXPLORATION OF LINEAR ALGEBRA</span><span>VERSION 1.0.0 <i /> BROWSER ONLY</span></div></div>
    </aside>
    {menuOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <main className="main-area"><header className="topbar"><div className="breadcrumb"><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button><span className="crumb-muted">SPACE</span><span className="crumb-slash">/</span><span>{current.label}</span></div><div className="topbar-actions"><span className="availability"><span /> ALL SYSTEMS READY</span><button className="assistance-toggle" type="button" aria-label={assistance.mode === 'beginner' ? 'Beginner help' : 'Compact help'} aria-pressed={assistance.mode === 'beginner'} onClick={assistance.toggle}>{assistance.mode === 'beginner' ? 'Beginner help' : 'Compact help'}</button><button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle color theme" title="Toggle color theme">{dark ? <Sun size={16} /> : <Moon size={16} />}</button><div className="avatar">M</div></div></header><div className="page-content"><Outlet /></div><footer className="app-footer"><span><Activity size={13} /> MATRIX WORKSPACE <i /> MADE TO MAKE THE ABSTRACT VISIBLE</span><span><NavLink to="/about">About</NavLink> · <NavLink to="/help">Help</NavLink> · <NavLink to="/privacy">Privacy</NavLink> · BUILD YOUR INTUITION, ONE STEP AT A TIME <b>↗</b></span></footer></main>
  </div>;
}
