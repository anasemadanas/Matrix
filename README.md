# Matrix Workspace

A browser based linear algebra application for matrix arithmetic, row reduction, determinants, inverses, vector spaces, eigen analysis, decompositions, and matrix structure. Mathematical calculations are implemented in TypeScript and run locally in the browser.

## Features

- **Basic matrix operations:** addition, subtraction, multiplication, transpose, trace, scalar multiplication in the engine, and matrix property checks.
- **Row reduction:** REF, RREF, Gaussian elimination, and Gauss-Jordan elimination with pivot selection and recorded row operations.
- **Determinants:** recursive cofactor expansion with selected or automatic row/column, row reduction, and partial-pivot LU.
- **Inverse:** Gauss-Jordan, adjugate, and LU solve methods, with independent checks of both multiplication orders.
- **Vector mathematics:** arithmetic, dot/cross products, norms, normalization, angles, distance, projection, orthogonality, and vector space analysis.
- **Eigen analysis:** characteristic polynomial, numerical eigenvalues, real and complex eigenspaces, multiplicities, eigenvalue identities, and real diagonalization checks.
- **Decomposition:** LU without pivoting and with partial pivoting, Modified Gram-Schmidt QR, Householder QR, Cholesky, and one-sided Jacobi SVD.
- **Matrix analysis:** rank, null space, column and row spaces, bases, column independence and orthogonality, Frobenius/one/infinity/spectral norms, and spectral condition estimate.
- **Calculator UI:** grouped navigation, light/dark themes, dynamic matrix input, multi-matrix operations, spreadsheet paste, presets, step navigation, result copying, text export, heatmaps, and supported 2D vector plots.
- **Mathematical input assistance:** beginner/compact preference, parser-aware symbol and template keyboard, safe paste normalization, contextual syntax reference, symbolic Greek-variable suggestions, and debounced exact-text preview. Decimal matrix fields accept finite integer, decimal, and scientific notation; systems and symbolic fields retain their own exact parser rules.
- **Exact rational arithmetic:** normalized BigInt fractions, exact decimal/scientific-notation parsing, exact matrix/vector operations, row reduction, determinants, inverses, rank and fundamental subspaces, with a 4096-bit value guard.
- **Linear systems:** coefficient matrix plus constants input, Exact/Decimal/Auto modes, Gaussian and Gauss–Jordan elimination, Cramer's Rule, inverse and pivoted LU methods, consistency classification, parametric solutions, and exact or tolerance-based verification.
- **Learning center:** searchable lessons for core linear algebra and systems of equations, with examples linked to calculators.
- **Verified examples and contextual help:** examples cover registered methods, including exact-fraction systems, symbolic expressions, rectangular QR/SVD inputs, rank-deficient space analysis, and dimension-specific vector operations. Overwrite confirmation protects entered values. The Help page lists registry-derived method descriptions, example coverage, and Learning Center links.

## Technology

- React 19 and TypeScript 7 strict mode
- Vite 8 and React Router 7
- Tailwind CSS 4 with custom CSS theme tokens
- Lucide React icons
- Vitest, jsdom, and React Testing Library

There is no math.js dependency or backend. The production dependency list is intentionally small; math is implemented by this project.

## Install and run

```sh
npm install
npm run dev
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Run TypeScript project checks and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run Oxlint |
| `npm run test:e2e` | Run Chromium regression coverage and representative Firefox/WebKit smoke checks |

## Browser testing and release

Install the bundled Chromium runtime once, then run the end-to-end suite:

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright checks every catalog route, basic calculations and method selection, system solving, lesson search and calculator handoff, step navigation, matrix editing and validation, clipboard copy, vector input, theme persistence, mobile navigation, large-matrix scrolling, and a dense 10×10 SVD. Responsive viewport checks cover 1920×1080, 1440×900, 1024×768, 768×1024, and 390×844. Visual captures for the dashboard, learning center, systems solver, and representative calculators in both themes are written under `artifacts/screenshots/`. axe-core audits the dashboard and addition calculator in light and dark themes.

Phase 21 example checks execute all 42 registered algorithms against compatible fixtures, and verify basic matrix runner examples, exact rational system results, symbolic parsing, and rectangular decompositions. Browser checks cover method-specific dimensions, overwrite confirmation, vector operation selection, the exact worked-system example, symbolic autocomplete, keyboard navigation, and result-to-lesson links.

Chromium runs the full E2E suite in CI. Representative calculation, exact fraction, symbolic, visualization, and mobile viewport smoke checks also run in Firefox and WebKit locally; WebKit automation is not a physical Safari test. The axe checks cover selected Chromium pages and do not replace a full screen-reader review. Viewport tests include a 200%-equivalent content width; actual browser zoom and manual screen-reader behavior were unavailable in the automated environment. Calculations run synchronously on the main thread except for the measured large SVD path; clipboard copy requires browser clipboard access (normally a secure context).

For static production deployment, run `npm run build` and publish the contents of `dist/`. Configure the host to serve `index.html` as the fallback for application routes such as `/determinant` and `/analysis/null-space`. Validate the deployed build with `npm run preview` locally first. There is no API server or database to deploy.

The first stable release is version **1.0.0**. Release checks required here are the full unit suite, lint, TypeScript/production build, all Chromium Playwright tests, and the specified responsive checks. Cross-engine and manual assistive-technology review remain follow-up validation.

## Routes

The sidebar organizes the dashboard, five basic operations, four row reduction methods, determinant/inverse/rank, vector operations and vector spaces, eigen tools, four decomposition choices, and advanced space/norm analysis. The older `/operations` and `/row-reduction` paths redirect to their first tool.

## Architecture

```text
src/
├── app/                 # Router, shell, theme, and route integration tests
├── core/
│   ├── exact/           # BigInt rational arithmetic and exact linear algebra
│   ├── systems/         # Floating-point linear-system solving and verification
│   ├── algorithms/      # Typed algorithm contracts and matrix registries
│   ├── matrix/          # Matrix model, validation, operations, and properties
│   ├── vectors/         # Vector operations and RREF-based space algorithms
│   ├── eigen/           # Polynomial, numerical eigensolvers, eigenspaces
│   ├── decompositions/  # LU, QR, Cholesky, SVD, and matrix analysis
│   └── solutions/       # Framework-independent operation/solution-step types
├── features/            # Feature pages, UI calculators, and thin calculation adapters
│   ├── systems/         # Linear-system editor, modes, methods, and solution display
│   └── learn/           # Lesson content, navigation, and calculator integrations
├── shared/              # Matrix editor/display, solution viewer, visualizations
└── test/                # Vitest setup
```

`core` does not import React or feature UI. Each multi-method algorithm has its own implementation and registry entry. UI calculator runners select registered algorithms and adapt their typed output for shared result components; they do not implement mathematical algorithms. Matrix and vector inputs are readonly at public boundaries, and calculations work on copies where mutation is required.

## Algorithm extension guide

1. Define typed input and result contracts in the relevant `core` feature folder.
2. Implement a focused `MatrixAlgorithm<Input, Output>` with a stable descriptor, input validation, and a meaningful error path.
3. Record only real mathematical operations in `Solution.steps`; include before/after snapshots when the operation changes a matrix.
4. Register the algorithm in its feature registry. Do not add an operation-specific branch to a central calculation service.
5. Add independent expected-value tests and, where possible, a reconstruction or invariant check. Include invalid input and tolerance cases.
6. Connect the registry entry through a small feature runner and shared input/result components.

## Numerical behavior and limitations

- Calculations use JavaScript binary64 floating-point numbers. Most algorithms accept an absolute tolerance, generally defaulting to `1e-10`; near-zero classification can therefore depend on scale.
- Basic matrix/vector operations reject non-finite arithmetic results. Determinant algorithms retain overflow warnings where a numeric determinant exceeds the representable range. Near-singular inverse methods return no inverse when pivots or determinants are at/below tolerance.
- SVD is a real, iterative one-sided Jacobi method. It is approximate; an unconverged or unreconstructed factorization is explicitly unverified. Low-rank approximation requires a verified SVD.
- Eigenvalues for 2×2 and 3×3 matrices use numerical polynomial roots; larger matrices use shifted QR iteration. Complex eigenvalues and eigenvectors are supported, but complex-valued `P·D·P⁻¹` construction is not.
- Exact arithmetic is currently exposed by the Systems calculator and the pure APIs in `core/exact`; the general matrix/vector calculator editors and all eigen/decomposition algorithms remain floating-point. Decimal mode for systems supports Gaussian and Gauss–Jordan methods; Cramer, inverse, and pivoted LU are exact-mode methods in this UI. Exact matrices are limited to 12 rows, 12 coefficient columns, and 4096 bits per rational numerator or denominator; exact row-operation history is capped at 250 steps.
- Recursive cofactor expansion has factorial-like growth and is intended mainly for small matrices. LU/QR/Cholesky and numerical eigen methods are preferable for larger inputs.
- Matrix input has no small fixed dimension cap, but browser memory and computation time remain practical limits. Eigenvector diagrams are limited to real 2×2 cases; vector diagrams are limited to 2D.
- Mathematical notation uses Unicode and plain text rather than MathJax/KaTeX. The app does not persist a recent-calculation history. Calculations are synchronous, so there is no loading state.
- Browser screenshots are captured for seven representative areas in light and dark themes. Full Playwright/axe coverage is Chromium; representative Firefox and WebKit workflows are covered by a separate smoke suite. Manual screen-reader review is not included.

## Verification

Tests cover independent expected values, dimension and tolerance errors, row-operation snapshots, determinant agreement between methods, both inverse products, eigenvector residuals, diagonalization reconstruction, decomposition reconstruction, matrix-space invariants, route rendering, matrix editing beyond ten rows, and solution-step controls. Run `npm test`, `npm run lint`, `npm run build`, and `npm run test:e2e` before shipping changes.

Run `npm audit` to check the dependency tree against the configured npm advisory database. The current lockfile installs cleanly and the audit reports no known vulnerabilities.

## Interactive visualizations

The `/visualizations` route is lazy-loaded and uses SVG for 2D coordinate plots. It includes vector operations, editable 2×2 linear transformations with visual interpolation controls, determinant area/orientation, real 2×2 eigenvectors, 2D systems of lines, Householder QR columns, and SVD circle-to-ellipse / rank approximation views. Matrix, vector, determinant, eigen, system, QR, and SVD values come from the existing core engines; SVG components only map prepared coordinates to the viewBox. Visualizations use binary64 display coordinates. Navigating from supported matrix and vector calculators transfers their current 2×2 / 2D values to the visualization route; visualization approximations never change calculator results.

Plots support wheel zoom, pointer pan, grid and label toggles, accessible SVG titles, and text summaries. Transform animation uses linear entry-wise interpolation from identity to A; intermediate frames are illustrative and are not generally linear maps. Reduced-motion settings shorten CSS transitions; no continuous animation loop runs when playback is paused or unmounted.

Geometric plotting currently covers 2D. The systems view supports two equations in two variables. Determinant volume scaling for 3×3 matrices, 3D plots, geometric null/column-space views, and visual LU/Cholesky diagrams are not implemented. The plotted systems classify through the existing numeric solver, so line coordinates are floating-point approximations even when an exact solver result exists.

The Phase 15 build recorded initial JavaScript at 478.39 kB raw / 147.64 kB gzip and the visualization route chunk at 20.83 kB raw / 6.80 kB gzip. The visualization route remains a separate lazy chunk; importing the normal initial route does not load the SVG visualization page.

## Solution export

Calculation and lesson export controls provide Markdown, plain text, LaTeX snippets or complete documents, versioned JSON, CSV for matrix results, and PNG. In the visualizations workspace, PNG captures the active SVG plot at high resolution; other results render a readable text-based PNG. PDF uses the browser's local print dialog with A4 or Letter paper, portrait or landscape layout, selectable text, print margins, and page counters. No server or PDF package is used.

The shared solution viewer covers matrix operations, row reduction, determinants, inverse calculations, vector operations and spaces, eigen analysis, decompositions, and matrix analysis. Systems export keeps exact rational inputs and answers as fraction strings, includes exact row-operation history, and marks decimal results as approximate. Symbolic results preserve the displayed expression and restrictions. Lessons export definitions, formulas, worked examples, and practice prompts; practice answers are excluded unless selected.

JSON uses schema version 1 and includes operation/algorithm IDs, input values, mode, result, steps, verification, warnings, and assumptions. BigInt and rational values serialize as strings. CSV can export matrix/vector results or any numeric matrix/vector input and prefixes formula-like text cells to protect spreadsheet users. User strings are HTML escaped in print and PNG SVG output, escaped for LaTeX, and filenames are restricted to safe characters. JSON and text-image output have size limits; print documents are limited to 200 pages and 2 MB of prepared text.

The print/PDF path uses the browser's built-in print renderer, so exact PDF appearance and page breaks depend on the browser. LaTeX has unit-tested syntax and escaping but no TeX compiler is installed in this workspace. PNG supports a white background only; transparent and dark-background output are not available. For multi-panel SVD, the PNG action captures the first visible plot. Export previews are provided by the native print view; other formats download directly.

Phase 16 sample outputs are in `artifacts/phase16/` (`sample.pdf`, `sample-letter-landscape.pdf`, `.tex`, `.json`, `.csv`, `.md`, `.txt`, `.png`, `exact-system.csv`, plus `visualization.png` and `visualization.pdf`). The export module is lazy-loaded. Current production build assets: initial JavaScript 478.95 kB raw / 147.93 kB gzip; export chunk 13.28 kB raw / 4.96 kB gzip; visualization route chunk 21.63 kB raw / 6.96 kB gzip.



## Performance and background calculations

The client remains browser-only. The measured expensive path is dense SVD: matrices with at least 1,024 cells and no dimension above 32 use the native module worker; smaller matrices remain synchronous to avoid worker startup cost. The SVD worker reuses the registered Jacobi implementation, returns its warnings, residual, convergence status, factors, and solution steps, reports actual completed sweeps, and can be terminated from the Cancel action. A 60-second worker timeout and 32×32 / 256-sweep resource limits fail visibly. Worker failures do not silently fall back to main-thread work.

The worker protocol also supports exact linear systems (fraction strings across the boundary, up to 12 equations and 23 variables) and symbolic expression simplification (the existing parser's 512-character and term limits). These kernels are tested for value and restriction preservation; current UI dispatch uses the worker only for the measured SVD case. Exact, symbolic, and other bounded UI operations stay synchronous until measurements justify a separate threshold.

Laboratory measurements from Chromium on the local development setup (2026-12-29, dedicated Playwright worker for the benchmark, not low-end hardware or field Core Web Vitals):

| SVD size | Synchronous calculation | Worker round trip | Timer delay while calculation runs (sync / worker) |
| --- | ---: | ---: | ---: |
| 10×10 | 4.9 ms | 38.3 ms | 5.0 ms / 0.3 ms |
| 20×20 | 20.1 ms | 66.1 ms | 20.2 ms / 0.7 ms |
| 32×32 | 83.8 ms | 120.7 ms | 83.9 ms / 0.6 ms |

All worker singular values matched the synchronous results exactly in these runs; convergence status and reconstruction residuals also matched. One Chromium heap snapshot during the benchmark was 47.4 MB; no repeated-session leak test or stable-memory claim was made. The timer probe is a laboratory main-thread responsiveness proxy, not INP. In the full four-worker E2E run, the 10×10 UI interaction took 422.7 ms and recorded a 128 ms long task; that wall time includes React result rendering and concurrent test load. No solver attribution is claimed for that long task.

The Phase 17 main JavaScript baseline was 481.69 kB raw / 148.86 kB gzip. The Phase 18 build measured 484.77 kB raw / 150.07 kB gzip for the main JavaScript (+3.08 kB raw / +1.21 kB gzip). The worker is a separate 43.25 kB raw asset / 13.82 kB gzip / 12.24 kB Brotli and is created only for the large SVD path. Brotli size for the previous build is unavailable, so no Brotli comparison is claimed.

Full Playwright interaction and axe coverage uses Chromium. Representative Firefox and WebKit flows are tested separately. CPU-throttled runs, slow-network runs, and real-user Core Web Vitals were not measured. Static CDN hosting remains suitable; actual bandwidth and CDN limits depend on the hosting provider.


## Production build and static deployment

Use Node.js 22.12 or newer in the Node 22 line (the repository pins 22.12.0 in `.nvmrc`) and the committed npm lockfile:

```sh
npm ci
npm test
npm run lint
npm run build
npm run preview
```

Vite minifies production code and emits no source maps. The initial calculator shell and common calculation modules load with the first route; workspace pages, lesson content, export controls, and visualizations use separate chunks. The SVD module worker is emitted as a hashed asset. The current Phase 21 release-preparation build measured 507.85 kB raw / 156.24 kB gzip for initial JavaScript; the worker is 43.25 kB raw. This is a local lab bundle measurement, not a network or field performance result.

One Chromium production-preview lab sample recorded navigation load durations of 284 ms for Home, 243 ms for Determinant, 246 ms for a lesson, 246 ms for SVD, and 245 ms for Visualizations. Their loaded JavaScript response bodies totaled 498.7, 508.1, 540.2, 508.1, and 535.4 kB respectively. These local preview measurements are not LCP/CLS field data, were not CPU/network throttled, and are not a production hosting benchmark.

### Cloudflare Pages

Create a Pages project from the repository with **Build command** `npm run build` and **Build output directory** `dist`. The repository pins Node.js 22.12.0 in `.nvmrc`; Cloudflare Pages can use this file for the build runtime. Set the public build variable `VITE_SITE_URL` to the deployed HTTPS origin (for example, the actual `https://<your-project>.pages.dev` or custom domain). It is intentionally not set in this repository; `.env.example` contains an empty placeholder. With it, the build creates an absolute `sitemap.xml` for public calculator and lesson routes and a matching `robots.txt`; without it, the build skips the sitemap instead of inventing a domain. Do not put secrets in `VITE_*` variables because Vite embeds them into client assets.

Cloudflare Pages serves the app shell for nested routes by default when there is no top-level `404.html`; the app-asset `assets/404.html` lets missing chunks return 404 without disabling that SPA fallback. The `public/_headers` file applies security headers and revalidation to entry documents, and one-year immutable caching to Vite's content-hashed `/assets/*`. Cloudflare Pages applies these files automatically. For another static host, configure equivalent SPA fallback, headers, and caching rules. Configure the custom domain and HTTPS in the hosting provider; this repository does not create or publish a domain. To update, build and deploy a new Pages deployment; to roll back, select a prior successful deployment in Pages. HTML is not long-lived cached, reducing stale references to removed chunks.

The fallback serves the app shell with HTTP 200 for unknown paths; React then displays a 404 view and marks it `noindex`. Static SPA hosts cannot return a true per-route 404 status without host-specific rules. Client-side metadata and lesson content are populated after React starts, so this build is not prerendered: crawlers that do not execute JavaScript will see only the generic HTML shell. Google and other JS-capable crawlers may render the client app, but indexing is not guaranteed. No runtime server, analytics, or server-side calculation is used.

Before a public release, follow [`RELEASE_CHECKLIST.md`](RELEASE_CHECKLIST.md) for the actual domain variable, live Cloudflare headers, direct-route/refresh smoke checks, sitemap verification, accessibility follow-up, and rollback steps. Local preview does not prove the deployed edge configuration.

### Metadata, privacy, and production security

Route metadata, canonical URLs, Open Graph/Twitter cards, breadcrumbs, and JSON-LD are centralized under `src/shared/seo`. Set `VITE_SITE_URL` so canonical URLs and structured-data URLs point to the actual deployment. Local workspace, history, saved matrices, and missing routes are marked `noindex`; private routes are excluded from the sitemap and disallowed by `robots.txt`. The Learning Center contains the title, explanation, formula, worked example, practice prompt, and calculator link for each lesson. The public `/about`, `/help`, and `/privacy` pages describe capabilities, mathematical/browser limitations, local storage, and user workflows.

Cloudflare's `_headers` policy disables object embedding and framing, restricts scripts and connections to the same origin, permits the app's inline style attributes and local `blob:` image/worker URLs, and sets MIME sniffing, referrer, permissions, and HSTS controls. Inline styles remain allowed for existing visualization styles. More-specific cache rules detach the general HTML revalidation policy before applying immutable caching to hashed assets. The app uses no external fonts, renderer CDN, analytics, or external calculation endpoints. The browser print view escapes user text before HTML insertion; SVG export escapes text and bounds output; CSV protects formula-like cells; JSON imports are schema-validated; symbolic expressions use the bounded parser and do not use `eval` or `new Function`.

Calculations and exports run locally. Workspace data is stored in this browser and is not encrypted; browser clearing or storage eviction can remove it. Use the Workspace page or browser site-data controls to delete records. Static asset delivery still reaches the configured hosting provider, whose request logs and limits are governed by that provider. The in-app Privacy page gives users the same explanation.

### Continuous integration and remaining checks

GitHub Actions runs `npm ci`, unit tests, lint, production build, and Chromium Playwright tests on pushes and pull requests. It does not publish deployments. Representative workflows passed in Playwright Firefox and WebKit; physical mobile devices, field Core Web Vitals, production traffic, and manual assistive-technology review have not been verified. The current full `npm audit` reports zero vulnerabilities. Run `npm run test:e2e` locally for the Chromium suite plus the cross-browser smoke project.

## License

This repository contains an MIT license; see [`LICENSE`](LICENSE). Dependencies retain their own terms. Current installed dependency metadata is predominantly MIT and includes MPL-2.0 and BlueOak-1.0.0 packages among build/test tooling; review their package notices when redistributing those tools or source bundles.
