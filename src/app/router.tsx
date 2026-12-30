import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { FeaturePage } from '../features/matrix-operations/pages/FeaturePage';
import { featureCatalog } from '../shared/constants/features';
import { VectorOperationsPage } from '../features/vectors/pages/VectorOperationsPage';
import { EigenvaluesPage } from '../features/eigenvalues/pages/EigenvaluesPage';
import { DecompositionPage } from '../features/decompositions/pages/DecompositionPage';
import { MatrixAnalysisPage } from '../features/decompositions/pages/MatrixAnalysisPage';
import { CalculatorPage } from '../features/calculators/pages/CalculatorPage';
import { LearnRoute } from '../features/learn/components/LearnRoute';
import { SystemsRoute } from '../features/systems/components/SystemsRoute';
import { VisualizationsRoute } from '../features/visualizations/components/VisualizationsRoute';
import { PrivacyPage } from '../features/information/pages/PrivacyPage';
import { NotFoundPage } from '../features/information/pages/NotFoundPage';
import { RouteErrorPage } from './layouts/RouteErrorPage';
import { AboutPage } from '../features/information/pages/AboutPage';
import { HelpPage } from '../features/information/pages/HelpPage';
import { WorkspaceRouteFallback } from './layouts/WorkspaceRouteFallback';
import { SymbolicRouteFallback } from './layouts/SymbolicRouteFallback';

export const router = createBrowserRouter([{ element: <MainLayout />, errorElement: <RouteErrorPage />, children: [
  { path: '/', element: <DashboardPage /> },
  { path: 'learn', element: <LearnRoute /> },
  { path: 'learn/:slug', element: <LearnRoute /> },
  { path: 'systems', element: <SystemsRoute /> },
  { path: 'symbolic', HydrateFallback: SymbolicRouteFallback, lazy: async () => ({ Component: (await import('../features/symbolic/pages/SymbolicPage')).SymbolicPage }) },
  { path: 'visualizations', element: <VisualizationsRoute /> },
  { path: 'privacy', element: <PrivacyPage /> },
  { path: 'about', element: <AboutPage /> },
  { path: 'help', element: <HelpPage /> },
  { path: 'workspace', HydrateFallback: WorkspaceRouteFallback, lazy: async () => ({ Component: (await import('../features/workspace/pages/WorkspacePage')).WorkspacePage }) },
  { path: 'history', HydrateFallback: WorkspaceRouteFallback, lazy: async () => ({ Component: (await import('../features/workspace/pages/HistoryPage')).HistoryPage }) },
  { path: 'saved-matrices', HydrateFallback: WorkspaceRouteFallback, lazy: async () => ({ Component: (await import('../features/workspace/pages/SavedMatricesPage')).SavedMatricesPage }) },
  { path: 'operations', element: <Navigate to="/operations/addition" replace /> },
  { path: 'row-reduction', element: <Navigate to="/row-reduction/ref" replace /> },
  { path: 'decomposition', element: <DecompositionPage /> },
  { path: 'analysis', element: <MatrixAnalysisPage /> },
  ...featureCatalog.slice(1).filter((feature) => !['/learn', '/systems', '/symbolic', '/visualizations', '/workspace', '/history', '/saved-matrices'].includes(feature.path)).map((feature) => ({ path: feature.path.slice(1), element: feature.path.startsWith('/operations/') ? <CalculatorPage key={feature.path} tool={feature.path.split('/').at(-1)!} /> : feature.path.startsWith('/row-reduction/') ? <CalculatorPage key={feature.path} tool="row-reduction" /> : feature.path === '/determinant' ? <CalculatorPage key={feature.path} tool="determinant" /> : feature.path === '/inverse' ? <CalculatorPage key={feature.path} tool="inverse" /> : feature.path === '/analysis/rank' ? <CalculatorPage key={feature.path} tool="rank" /> : feature.path === '/vectors' || feature.path === '/vector-spaces' || feature.path === '/linear-independence' ? <VectorOperationsPage key={feature.path} /> : feature.path.startsWith('/eigen') || feature.path === '/diagonalization' ? <EigenvaluesPage key={feature.path} /> : feature.path.startsWith('/decomposition/') ? <DecompositionPage key={feature.path} /> : feature.path.startsWith('/analysis/') ? <MatrixAnalysisPage key={feature.path} /> : <FeaturePage key={feature.path} /> })),
  { path: '*', element: <NotFoundPage /> },
]}]);
