import { lazy, Suspense } from 'react';

const LearnPage = lazy(() => import('../pages/LearnPage').then((module) => ({ default: module.LearnPage })));

export function LearnRoute() {
  return <Suspense fallback={<p role="status">Loading lessons…</p>}><LearnPage /></Suspense>;
}
