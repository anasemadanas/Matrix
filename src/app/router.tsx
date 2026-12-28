import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { FeaturePage } from '../features/matrix-operations/pages/FeaturePage';
import { featureCatalog } from '../shared/constants/features';
import { VectorOperationsPage } from '../features/vectors/pages/VectorOperationsPage';
import { EigenvaluesPage } from '../features/eigenvalues/pages/EigenvaluesPage';
import { DecompositionPage } from '../features/decompositions/pages/DecompositionPage';
import { MatrixAnalysisPage } from '../features/decompositions/pages/MatrixAnalysisPage';

export const router = createBrowserRouter([{ element: <MainLayout />, children: [
  { path: '/', element: <DashboardPage /> },
  ...featureCatalog.slice(1).map((feature) => ({ path: feature.path.slice(1), element: feature.path === '/vectors' ? <VectorOperationsPage /> : feature.path === '/eigenvalues' ? <EigenvaluesPage /> : feature.path === '/decomposition' ? <DecompositionPage /> : feature.path === '/analysis' ? <MatrixAnalysisPage /> : <FeaturePage /> })),
  { path: '*', element: <DashboardPage /> },
]}]);
