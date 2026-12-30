import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';

export function RouteErrorPage() {
  const error = useRouteError();
  const title = isRouteErrorResponse(error) && error.status === 404 ? 'This page isn’t here' : 'This page could not load';
  return <section className="learn-page"><header className="learn-hero"><span className="eyebrow">MATRIX WORKSPACE</span><h1>{title}</h1><p>A deployed update may have replaced a cached page resource. Refresh to load the current version.</p><div className="learn-actions"><button className="learn-action" onClick={() => window.location.reload()}>Refresh this page</button><Link className="learn-action" to="/">Return home</Link></div></header></section>;
}
