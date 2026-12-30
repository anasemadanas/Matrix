import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const base = process.env.VITE_SITE_URL?.replace(/\/$/, '');
if (!base) {
  console.log('VITE_SITE_URL is unset; skipped sitemap generation (configure the deployed HTTPS origin).');
  process.exit(0);
}

let origin;
try { origin = new URL(base); } catch { throw new Error('VITE_SITE_URL must be a valid HTTPS origin or base URL.'); }
if (origin.protocol !== 'https:' || origin.pathname !== '/' || origin.username || origin.password || origin.search || origin.hash) throw new Error('VITE_SITE_URL must be an HTTPS origin without a path, credentials, query, or fragment.');

const routes = [
  '/', '/learn', '/systems', '/symbolic', '/visualizations', '/privacy', '/about', '/help', '/decomposition', '/analysis',
  '/operations/addition', '/operations/subtraction', '/operations/multiplication', '/operations/transpose', '/operations/properties',
  '/row-reduction/ref', '/row-reduction/rref', '/row-reduction/gaussian-elimination', '/row-reduction/gauss-jordan',
  '/determinant', '/inverse', '/analysis/rank', '/analysis/null-space', '/analysis/column-space', '/analysis/row-space', '/analysis/norms',
  '/vectors', '/vector-spaces', '/linear-independence', '/eigenvalues', '/eigenvectors', '/diagonalization',
  '/decomposition/lu', '/decomposition/qr', '/decomposition/cholesky', '/decomposition/svd',
];
const lessonSource = await readFile(resolve('src/features/learn/content/lessons.ts'), 'utf8');
const lessonPaths = [...lessonSource.matchAll(/\['([a-z0-9-]+)',\s*'[^']+',\s*'\/[^']+'\]/g)].map((match) => `/learn/${match[1]}`);
if (lessonPaths.length === 0) throw new Error('No lesson routes were found; refusing to publish an empty lesson sitemap.');
const locations = [...new Set([...routes, ...lessonPaths])].map((path) => `${base}${path}`);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations.map((location) => `  <url><loc>${location.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</loc></url>`).join('\n')}\n</urlset>\n`;
await mkdir(resolve('dist'), { recursive: true });
await writeFile(resolve('dist/sitemap.xml'), xml);
await writeFile(resolve('dist/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /workspace\nDisallow: /history\nDisallow: /saved-matrices\nSitemap: ${base}/sitemap.xml\n`);
console.log(`Generated sitemap with ${locations.length} public routes.`);
