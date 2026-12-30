import { featureCatalog } from '../constants/features';
import type { Lesson } from '../../features/learn/types/lesson';

export interface PageMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  kind: 'website' | 'article' | 'private' | 'not-found';
  breadcrumbs: readonly { name: string; path: string }[];
}

const siteTitle = 'Matrix Workspace';
const fallbackDescription = 'Explore matrix calculations, linear systems, vectors, and step-by-step linear algebra lessons in your browser.';
const routeDescriptions: Record<string, string> = {
  '/': 'Explore matrices and linear algebra with interactive calculators, worked solutions, and guided lessons.',
  '/learn': 'Study linear algebra with definitions, formulas, verified worked examples, practice, and linked calculators.',
  '/systems': 'Solve and classify linear equation systems with exact fractions or clearly labeled numerical calculations.',
  '/symbolic': 'Explore bounded symbolic polynomial matrix calculations and their domain restrictions.',
  '/visualizations': 'Explore vectors, transformations, determinants, eigenvectors, systems, and SVD with interactive diagrams.',
  '/decomposition': 'Choose a matrix factorization and explore LU, QR, Cholesky, and singular value decomposition.',
  '/analysis': 'Explore matrix rank, null spaces, row and column spaces, and matrix norms.',
  '/about': 'Learn what Matrix Workspace can calculate, where it uses exact or approximate arithmetic, and its browser-based limits.',
  '/help': 'Learn how to enter calculations, choose arithmetic modes, manage local workspace data, and export results.',
};
const categoryRoutes: Record<string, { label: string; description: string }> = {
  '/decomposition': { label: 'Matrix Decompositions', description: routeDescriptions['/decomposition']! },
  '/analysis': { label: 'Matrix Analysis', description: routeDescriptions['/analysis']! },
};
const privatePaths = new Set(['/workspace', '/history', '/saved-matrices']);

function normalizePath(path: string): string {
  const normalized = path.replace(/\/{2,}/g, '/').replace(/\/$/, '');
  return normalized || '/';
}

export function resolvePageMetadata(pathname: string, lesson?: Lesson): PageMetadata {
  const path = normalizePath(pathname);
  const crumbs: PageMetadata['breadcrumbs'][number][] = [{ name: 'Home', path: '/' }];
  if (privatePaths.has(path)) return { title: `${path === '/workspace' ? 'Local Workspace' : path === '/history' ? 'Calculation History' : 'Saved Matrices'} | ${siteTitle}`, description: 'Private browser workspace data. This page is not intended for search indexing.', canonicalPath: path, kind: 'private', breadcrumbs: crumbs };

  if (path.startsWith('/learn/')) {
    if (!lesson || path !== `/learn/${lesson.slug}`) return { title: `Page not found | ${siteTitle}`, description: 'The requested Matrix Workspace page could not be found.', canonicalPath: path, kind: 'not-found', breadcrumbs: crumbs };
    const description = `${lesson.definition} ${lesson.example}`.replace(/\s+/g, ' ').slice(0, 158).trim();
    return { title: `${lesson.title} | Learn Linear Algebra | ${siteTitle}`, description, canonicalPath: `/learn/${lesson.slug}`, kind: 'article', breadcrumbs: [...crumbs, { name: 'Learning Center', path: '/learn' }, { name: lesson.title, path: `/learn/${lesson.slug}` }] };
  }

  if (path === '/privacy') return { title: `Privacy | ${siteTitle}`, description: 'Learn what Matrix Workspace stores in your browser, what leaves your device, and how to delete local data.', canonicalPath: path, kind: 'website', breadcrumbs: [...crumbs, { name: 'Privacy', path }] };
  if (path === '/about' || path === '/help') {
    const name = path === '/about' ? 'About' : 'Help';
    return { title: `${name} | ${siteTitle}`, description: routeDescriptions[path]!, canonicalPath: path, kind: 'website', breadcrumbs: [...crumbs, { name, path }] };
  }
  const feature = featureCatalog.find((item) => item.path === path);
  const category = categoryRoutes[path];
  if (!feature && !category) return { title: `Page not found | ${siteTitle}`, description: 'The requested Matrix Workspace page could not be found.', canonicalPath: path, kind: 'not-found', breadcrumbs: crumbs };
  const label = category?.label ?? feature!.label;
  const description = routeDescriptions[path] ?? `${feature!.intro} ${feature!.description}.`;
  const name = path === '/' ? 'Home' : label;
  if (path !== '/') crumbs.push({ name, path });
  return { title: path === '/' ? `${siteTitle} | Linear Algebra, Clearly` : `${label} | ${siteTitle}`, description, canonicalPath: path, kind: 'website', breadcrumbs: crumbs };
}

export function buildStructuredData(metadata: PageMetadata, siteUrl?: string): readonly Record<string, unknown>[] {
  if (metadata.kind === 'private' || metadata.kind === 'not-found') return [];
  const base = siteUrl?.replace(/\/$/, '');
  const absolute = (path: string) => base ? `${base}${path}` : undefined;
  const data: Record<string, unknown>[] = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: siteTitle, ...(absolute('/') ? { url: absolute('/') } : {}) },
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: siteTitle, applicationCategory: 'EducationalApplication', operatingSystem: 'Any modern browser', description: fallbackDescription, ...(absolute('/') ? { url: absolute('/') } : {}) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: metadata.breadcrumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, ...(absolute(item.path) ? { item: absolute(item.path) } : {}) })) },
  ];
  if (metadata.kind === 'article') data.push({ '@context': 'https://schema.org', '@type': 'LearningResource', name: metadata.title.split(' | ')[0], description: metadata.description, learningResourceType: 'Lesson', educationalLevel: 'Higher education', ...(absolute(metadata.canonicalPath) ? { url: absolute(metadata.canonicalPath) } : {}) });
  return data;
}
