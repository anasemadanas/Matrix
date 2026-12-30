# Phase 20 Final Audit

## Decision

**Conditional go for staging; production release remains gated.** The local application, calculations, emitted worker, routes, and client-side safeguards passed the available automated checks. A real `VITE_SITE_URL` and a deployed-host review of Cloudflare Pages headers, SPA routes, and missing-asset behavior are still required before public production release.

## Audit work

- Added independent NumPy/SymPy-derived fixtures covering determinant and inverse algorithms, `Ax=b`, rectangular SVD reconstruction and orthogonality, Cholesky, eigenvalue multiplicity/defective/complex cases, exact rational operations, vector projection, and symbolic domain restrictions. Reference values were generated with NumPy 2.5.5 and SymPy 1.14.0.
- Fixed five Oxlint warnings in workspace async loading and route fallback component placement.
- Added a production-preview check for direct routes, refresh, same-origin-only requests, and the emitted local SVD worker. It measures timer delay and verifies a 32×32 diagonal reference result.
- Removed the Google Fonts CSS import after the network audit found requests to `fonts.googleapis.com` and `fonts.gstatic.com` despite the repository's same-origin CSP. The app now uses system font stacks and the production route check confirms requests stay on the local origin.
- Fixed the worker E2E fixture to wait for IndexedDB save completion before navigation. The initial test raced the asynchronous save, and its interim progress-state assertion could race a fast worker result.
- Added permanent AGENTS guidance for worker cancellation/lifecycle and persisted-record validation.

## Validation

- `npm ci`: passed; 131 packages audited, 0 vulnerabilities.
- `npm test -- --run`: 179 tests passed in 22 files.
- `npm run lint`: passed with no warnings.
- `npm audit --audit-level=moderate`: 0 vulnerabilities.
- `npm run build`: passed. Main JS 498.72 kB raw / 154.17 kB gzip; worker 43.25 kB. Sitemap is omitted because `VITE_SITE_URL` is unset.
- Playwright development run: 90 passed, 2 preview-only tests skipped. Firefox and WebKit smoke projects passed.
- Playwright production-preview Chromium run: 89 passed, 1 Vite-development-source benchmark skipped. Production route, worker, exports, workspace, responsive, themes, and accessibility checks passed. Direct route requests were same-origin only. The 32×32 SVD worker run completed in about 191 ms in the final full run; this is an unthrottled local sample, not a production-user performance claim.
- Existing axe coverage reports no serious violations on the dashboard and calculator in both themes; responsive coverage includes desktop, tablet, mobile, and 200%-equivalent layout width.

## Findings and limits

- The external font import contradicted the intended same-origin deployment policy; it has been removed.
- The numerical SVD stress fixture can reach a small reconstruction residual without satisfying the convergence condition. The implementation correctly reports the result as unverified when convergence fails; callers must retain that status instead of treating the residual alone as success.
- Numerical eigen/decomposition routines remain bounded by floating-point conditioning and convergence. Rational arithmetic is size-limited; symbolic algebra is bounded polynomial/rational support, not general-purpose CAS.
- No deployment, real-domain canonical/sitemap build, Cloudflare Pages header validation, low-end-device or throttled-network run, field Core Web Vitals, physical 200% zoom, or manual screen-reader review was performed. Axe checks are automated and scoped as above.
- No independent oracle was run for every possible input to every registered operation; mathematical references and existing per-feature regression suites cover representative algorithms and edge cases.

## Next actionable task

Choose the production HTTPS domain and deployment target, build with its `VITE_SITE_URL`, then verify the deployed CSP/cache headers, canonical and sitemap URLs, SPA route refresh, and missing static asset responses before approving public release.

## Phase 21 — Smart input and assistance final review

### Implementation and coverage

- All registered algorithms (42) have registry-derived Help, example-availability, and Learning Center coverage. `src/features/calculators/calculatorExamples.test.ts` executes every method against a compatible fixture and independently checks known outputs.
- Basic matrix examples are checked for add, subtract, multiply, transpose, and property checks. Determinant/inverse/row-reduction use a nonsingular square fixture. Cholesky/LU use a symmetric positive-definite fixture. QR/SVD use a separate rectangular fixture. Rank/null/column/row/structure analysis use a rank-deficient rectangular fixture. Vector operations use fixtures matched to each operation (including 3D cross product); vector-space examples include target coordinates.
- The Systems worked example loads exact fractions with confirmation and solves to `(2/3, -1/4)`. Symbolic input defaults to a supported rational expression and symbolic templates are parsed in tests. Exact arithmetic and symbolic features remain bounded as documented.
- Added method-specific vector result help and links, decomposition/eigen numerical explanations and lessons, and generic matrix floating-point notes plus algorithm lesson links. Symbolic completion is case-insensitive and restricted to supported Greek names and variables already in the expression. The inaccurate symbolic scientific-notation template was replaced with a supported power-of-ten expression.
- Fixed boolean orthogonality results being rejected by the finite-number guard. No deployment occurred.

### Validation

- `npm test -- --run`: 189 passed, 26 files.
- `npm run lint`: passed.
- `npm run build`: passed; main bundle 507.85 kB raw / 156.24 kB gzip, assistance chunk 1.43 kB / 0.70 kB gzip, worker 43.25 kB.
- Development Chromium: 104 passed, 2 production-only skipped. Includes 200%-equivalent viewport width, mobile layouts, both themes, keyboard autocomplete, overwrite dialogs, verified examples, accessibility checks, and workspace flows.
- Production preview Chromium: 105 passed, 1 development-only performance benchmark skipped. Direct routes/refresh, local worker, workspace, export, examples, and browser storage checks passed.
- Firefox and WebKit representative cross-browser workflows: 1 passed in each.
- Automated Axe coverage is scoped to dashboard and addition calculator in both themes; this is not a full site assistive-technology audit. Actual 200% browser zoom and manual screen-reader testing could not be run: the Windows Computer Use runtime returned `native pipe` unavailable, and no screen reader was exposed to the test environment.
- Baseline from previous comparable Phase 21 status: main JS 489.12 kB / 151.55 kB gzip. Current 507.85 kB / 156.24 kB gzip; increase 18.73 kB raw / 4.69 kB gzip. The current main chunk still triggers Vite’s >500 kB warning. `VITE_SITE_URL` is unset, so sitemap generation is skipped.

### Readiness

Phase 21 implementation is complete with the manual-check limitations above. Existing release gates remain: actual desktop zoom/screen-reader review when an environment is available, and deployment-domain/host-header checks. Do not deploy without authorization.

## Final release preparation (2026-12-30)

### Repository and bundle review

- Reviewed the current working tree; preserved existing modified/untracked project files. No release commit, tag, push, or deployment was made.
- No `console.debug`, `TODO`, `FIXME`, or secret-like literal matches were found in the reviewed application/configuration paths. Pre-existing untracked `artifacts/` contains Phase 16 sample exports and Playwright screenshots; Vite copies `public/`, not this directory, so these local files do not enter `dist/`. They were preserved.
- Confirmed `.nvmrc` is 22.12.0, CI reads it, `npm run build` is the build command, and Vite output is `dist/`. Cloudflare Pages configuration is documented in README and the new `RELEASE_CHECKLIST.md`.
- Bundle remains at 507.85 kB raw / 156.24 kB gzip for initial JS, 7.85 kB raw above Vite’s default 500 kB warning threshold. The worker is 43.25 kB, assistance panel 1.43 kB / 0.70 kB gzip. The threshold was not raised. No low-risk split was justified: the overage is small and another route/chunk boundary would restructure loading behavior for a 2.3% raw-byte reduction while initial JS is still 156.24 kB gzip. Reassess only if a measured route/network profile supports a targeted split.

### Deployment configuration verified in repository

- `public/_headers` contains CSP, HSTS, frame/content-type/referrer/permissions policies, HTML revalidation, and long immutable caching for hashed assets. Worker policy permits same-origin and blob workers; the production-preview test loaded the emitted worker locally.
- `public/assets/404.html` provides static missing-asset handling without a top-level `404.html` that would suppress Cloudflare Pages SPA fallback. Local production preview verified direct app routes and refresh.
- Export and local workspace flows passed the production-preview suite.
- `VITE_SITE_URL` is intentionally unset. Build validation requires an HTTPS origin with no path/query/fragment. Local production build therefore skipped sitemap generation; actual sitemap, canonical, Open Graph `og:url`, structured-data URLs, and deployed robots sitemap directive remain pending the real domain.
- Workspace, history, saved-matrix paths are noindex in app metadata, disallowed in `robots.txt`, and excluded from generated sitemap routes. As documented, metadata is client-rendered, so search-engine treatment still needs a live crawler-facing review.

### Pending checks and release status

- Actual 200% browser zoom and manual screen-reader testing remain unperformed: the Computer Use helper failed to connect to its native pipe and no screen reader was available. Existing checks cover keyboard flows, scoped Axe, and a 200%-equivalent viewport only.
- Live Cloudflare response headers, HTTPS/HSTS, deployed direct-route/refresh, static asset 404, deployed worker/export/storage smoke tests, sitemap/canonical URLs, search-engine submission, and rollback rehearsal have not been run because no production domain/deployment is configured.
- `RELEASE_CHECKLIST.md` separates completed local work from those pending manual/live actions and contains deployment and rollback instructions.
- Status: **READY WITH DOCUMENTED LIMITATIONS** for staging/release review. Public release is not ready until the pending accessibility and live-origin checks in the checklist pass. No hosting service was modified.

## Step 23 GitHub and Pages status update (2026-12-30)

- Git is on `main`, tracking `origin/main`; the initial inspection found them synchronized. GitHub CLI confirms the repository is **public**. The owner confirmed the LICENSE attribution and authorized local commit/push; local commit `e8383bb` was created. Do not push until the owner chooses public publication or authorizes a visibility change.
- A pattern-based security check found no known credentials/private-path matches in the worktree or available history. The 36 `artifacts/` files are screenshots and prior-phase sample exports/fixtures; they contain no pattern matches and are preserved. They remain candidates for the repository and are not copied to `dist/`.
- No Cloudflare integration is available and there is no actual deployment URL. Pages config is documented as branch `main`, build `npm run build`, output `dist`, Node 22.12.0, no backend/database/server compute. No staging or live behavior has been claimed.
- Initial staging must use a non-production preview with Access protection and a checked `X-Robots-Tag: noindex` response. Configure `VITE_SITE_URL` with that real staging HTTPS origin and verify generated sitemap, canonical/OG/structured-data URLs, and private-route exclusions. Configure production separately after an approved origin exists.
- Step 23 remains incomplete pending owner choice on public repository visibility and a push. Step 24 (live production audit) cannot begin until an authorized deployment exists. See `RELEASE_CHECKLIST.md`.
- A push to `main` may automatically deploy if a Pages project is already connected. Cloudflare account/project linkage could not be checked here; obtain explicit deployment authorization before any push that triggers production deployment.

## GitHub preparation audit (2026-12-30)

- `main` is checked out; no remote/upstream exists. The latest existing commit is `49c7942 Initial commit`. The working tree contains 95 changed/untracked paths; all existing work was preserved. No commit, push, history rewrite, branch deletion, remote repository creation, or deployment occurred.
- `.gitignore` covers local environments, dependencies, build output, temp files, test caches, Playwright output, editors, and OS files. `.env.example` is blank except explanatory text and is not ignored. `artifacts/` holds 36 useful prior-phase outputs and remains preserved/unignored; it is not copied to production `dist/`.
- Pattern-based scans found no secret matches in tracked files, working files, or available Git history and no machine-specific absolute paths in public docs. `.env.example` has no credentials. Treat this as pattern-based evidence only.
- `LICENSE` is present (MIT); confirm the existing attribution and Git author metadata before public publication. No license owner or license was selected or edited. Installed dependency metadata declares licenses (primarily MIT, also MPL-2.0 and BlueOak-1.0.0); keep applicable notices with redistributed dependencies.
- `npm ci` passed; 189 unit tests passed; lint and build passed; `npm audit` reported zero vulnerabilities. Build is 507.85 kB raw / 156.24 kB gzip initial JS with the pre-existing threshold warning. Existing browser results are recorded above. No browser suite was rerun because only repository ignore/template/documentation files changed.
- Release status remains **READY WITH DOCUMENTED LIMITATIONS**. GitHub repository creation/remote, publishing review, owner attribution confirmation, manual zoom/screen reader, actual origin, and live deployment checks remain pending. See `RELEASE_CHECKLIST.md` for release gates.
