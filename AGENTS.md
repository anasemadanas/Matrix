# Project guidance

## Structure
- React 19 + TypeScript + Vite client application; route composition lives in `src/app`.
- `src/features/<feature>` owns pages and UI; shared UI and navigation metadata live in `src/shared`.
- `src/core` contains pure matrix, vector, eigen, decomposition, algorithm registry, and solution logic. Keep UI out of core.
- `src/features/learn/content` owns lesson data; lesson presentation belongs in its components and pages.
- `src/features/export` owns export contracts, formatters, and file/print exporters; keep export controls shared and lazy-load the export implementation.
- `e2e` contains Playwright browser coverage; Vitest tests live beside source modules.

## Commands
- `npm run dev` starts Vite.
- `npm test` runs Vitest; `npm run test:e2e` runs Playwright.
- `npm run lint` runs Oxlint; `npm run build` type-checks and creates the production bundle.

## Project rules
- Preserve the client-only, feature-based architecture. Search for existing components, utilities, and algorithms before adding one.
- Keep edits relevant and small. Read only relevant files, avoid repeating architectural scans, and do not rewrite unrelated working files.
- Keep calculations in `src/core`; connect UI through existing algorithm registries and reuse their solution steps.
- Mathematical accuracy is mandatory. Check dimensions, hypotheses, signs, pivot indices, and intermediate steps independently; never trade correctness for token efficiency.
- Use the core validators and shared numerical tolerances. Exact arithmetic and floating-point approximations must be labeled distinctly; report unsupported convergence rather than inventing results.
- `src/core/exact` uses canonical `{ numerator: bigint, denominator: bigint }` rational values; parse strings directly and never route exact calculations through `Number`. JSON emits a fraction string. Keep the 4096-bit numerator/denominator guard and exact row-history cap unless a measured need justifies changing them.
- Exact support is opt-in through algorithms in `core/exact`; existing Number-based matrix algorithms remain Decimal mode. UI must not label Number results as exact. Auto mode may fall back only when it clearly reports that the result is approximate.
- Worker calculations must keep a typed request/result protocol, propagate cancellation, dispose listeners and workers on every exit path, and preserve the same validation and verification used by synchronous core algorithms.
- Validate imported or persisted workspace records at the boundary; preserve schema versions, representation labels, and documented size limits when saving, restoring, or exporting local data.
- Register algorithms with stable, unique operation-prefixed IDs and descriptors; route calculations through registries rather than duplicating implementations.
- Export the calculation result already held by its page or shared result component; preserve exact values as strings and label floating-point results as approximate.
- Use shared responsive typography/color tokens, visible focus states, semantic controls, and overflow-safe matrix/formula containers. Keep both themes readable.
- Add focused regression tests for changed mathematical behavior and meaningful UI behavior. Run targeted tests while developing and full test, lint, build, and browser regression checks for significant changes.
- Avoid unnecessary dependencies, abstractions, broad scans, and repeated architectural analysis. Keep reports concise and evidence-based.

## Known limitations
- General matrix/vector, eigen, decomposition, and visualization coordinates use browser floating-point numbers. `core/exact` provides bounded rational arithmetic; `core/symbolic` supports bounded polynomial/rational expressions and symbolic matrices with documented limits, not general-purpose computer algebra.
- Interactive plots currently cover 2D vectors/matrices and two-variable systems. Do not imply 3D determinant-volume, higher-dimensional geometric projections, or complex eigenvector plots are implemented.
- Eigen and decomposition routines are numerical and may not support every complex or ill-conditioned case. Surface limitations and convergence failures explicitly.
