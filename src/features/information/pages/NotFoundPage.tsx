import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return <section className="learn-page"><header className="learn-hero"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>This page isn’t here</h1><p>The address may be outdated or the page may have moved.</p><Link className="learn-action" to="/">Return to the Matrix Workspace home page</Link></header></section>;
}
