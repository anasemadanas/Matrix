import { lazy, Suspense } from 'react';
import type { ExportDocument } from '../../../features/export/types/export';
const HistoryCapture = lazy(() => import('../../../features/workspace/components/HistoryCapture').then((module) => ({ default: module.HistoryCapture })));
export function RecordCalculation({ document }: { readonly document: ExportDocument }) { return <Suspense fallback={null}><HistoryCapture document={document} /></Suspense>; }
