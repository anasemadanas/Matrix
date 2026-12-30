import { lazy, Suspense } from 'react';

const VisualizationsPage = lazy(() => import('../pages/VisualizationsPage').then((module) => ({ default: module.VisualizationsPage })));
export function VisualizationsRoute() { return <Suspense fallback={<p role="status">Loading visualizations…</p>}><VisualizationsPage /></Suspense>; }
