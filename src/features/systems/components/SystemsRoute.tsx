import { lazy, Suspense } from 'react';

const SystemsPage = lazy(() => import('../pages/SystemsPage').then((module) => ({ default: module.SystemsPage })));

export function SystemsRoute() {
  return <Suspense fallback={<p role="status">Loading equation solver…</p>}><SystemsPage /></Suspense>;
}
