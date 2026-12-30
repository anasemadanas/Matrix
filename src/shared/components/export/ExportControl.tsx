import { lazy, Suspense } from 'react';
import type { ExportDocument } from '../../../features/export/types/export';
const ExportActions = lazy(() => import('../../../features/export/components/ExportActions').then((module) => ({ default: module.ExportActions })));
export function ExportControl({ document }: { readonly document: ExportDocument }) { return <Suspense fallback={<span className="export-loading">Export</span>}><ExportActions document={document} /></Suspense>; }
