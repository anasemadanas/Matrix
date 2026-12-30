# Development Status

## Current phase

Phase 21 — Smart Mathematical Input, Contextual Hints & Beginner-Friendly UX. Implementation batches 1–4 are complete; final local validation passed.

## Completed this session

- Resumed Phase 21 Batch 1. Added operation-specific requirements and lesson links for vector operations and vector-space analysis.
- Restored `SavedMatrixActions`, which was missing from the workspace and caused the production-preview large-SVD cancellation flow to stall before loading saved inputs.
- Added a registry-derived algorithm coverage source and Help page section. The current coverage test verifies every registered determinant, inverse, row-reduction, decomposition, matrix-analysis, vector, and vector-space algorithm has a help description, example availability, and a lesson mapping.
- Added concise matrix-analysis result explanations for rank, nullity, condition number, norms, null spaces, orthogonality, and bases, with Learning Center links.

- Added a central parser capability registry for decimal, rational, and symbolic input, with supported examples, symbols, templates, Greek names, and a generated syntax reference.
- Added contextual symbol/template insertion at the active cursor, safe paste normalization, symbolic Greek autocomplete, debounced parsed preview, exact fraction/power typography, and persistent beginner/compact mode.
- Integrated assistance into matrix, vector, system, symbolic, scalar, and saved-matrix inputs. Lazy-loaded the assistance panel and symbolic route.
- Added matrix validation and confirmation before replacing user-entered values with templates, reset/clear, resize, saved matrices, calculator examples, or edited system examples.
- Added regression coverage for input insertion, autocomplete, preview, persistence, reference search, overwrite confirmation, and accessibility. Fixed Axe label/content mismatches on preference and matrix resize controls.

## Earlier checkpoint validation

- Targeted workspace Playwright: 3 passed after restoring the saved-matrix action.
- Targeted calculator coverage, input parser, and capability unit tests: 5 passed across 3 files.
- `npm run lint`: passed after cleanup.

- `npm test -- --run`: 181 passed across 23 files.
- `npm run lint`: passed.
- `npm run build`: passed. Initial JS 489.12 kB raw / 151.55 kB gzip; lazy math assistance panel 1.43 kB / 0.70 kB gzip; symbolic route 21.61 kB / 7.53 kB gzip. Sitemap skipped because `VITE_SITE_URL` is unset.
- Development Chromium Playwright: 97 passed, 2 production-only tests skipped. Covers routes, matrix workflows, mobile, themes, input help, symbolic behavior, Axe, workspace, and performance.
- Production-preview Chromium Playwright: 97 passed, 1 development-only performance benchmark skipped. Direct route/refresh, same-origin requests, worker, responsive, theme, Axe, and workspace checks passed.
- Production worker reference: 32×32 diagonal SVD completed in 196.5 ms round trip with 0.1 ms timer delay in this local run.
- Existing unit/E2E results do not establish low-end-device performance or exhaustive mathematical correctness for every possible input.

## Relevant files changed

- `src/shared/mathInput/` capability registry, normalization, preference context/provider, assistance UI, symbolic autocomplete/preview notation.
- `src/shared/components/matrix/MatrixInput.tsx`, vector inputs/calculators, systems, symbolic and workspace entry components.
- `src/features/calculators/pages/CalculatorPage.tsx`, `src/features/information/pages/HelpPage.tsx`, layout/router, input-related CSS.
- `e2e/math-input.spec.ts`, `e2e/browser-experience.spec.ts`, `e2e/workspace.spec.ts`, `e2e/production.spec.ts`, README.

## Known limitations

- Actual desktop browser zoom at 200% and manual screen-reader review were unavailable. Automated viewport checks cover the 200%-equivalent layout width; Axe coverage is scoped to dashboard and calculator pages in both themes.
- Physical mobile device and low-end/throttled-network behavior have not been measured.
- Numerical conditioning/convergence, bounded exact rational size, and bounded symbolic expression support remain product limitations.

## Architectural decisions

- Parser support and examples derive from a shared registry so input affordances do not promise unsupported syntax.
- Exact fractions stay text/fraction values; assistance and preview do not convert them through `Number`.
- Input normalization is context-aware and leaves ambiguous slash/multiplication forms unchanged.
- Assistance and symbolic routes are lazy-loaded to limit initial bundle cost; parsing stays in the existing core.
- Confirmation appears only when an action would replace user-entered values.

## Projection example regression checkpoint (2026-12-30)

- Confirmed root cause: the vector example intentionally asks before replacing nonempty inputs. The Playwright test did not accept the native confirmation, so Chromium dismissed it and `loadExample` returned before updating operation state. Trace/screenshot showed the confirmation dialog; after explicitly accepting it, the controlled operation became `vector.projection` and the two example inputs loaded. No router/effect/state synchronization conflict was involved.
- Kept the application’s overwrite confirmation and state flow unchanged; updated the regression test to accept the confirmation, assert Projection assistance and loaded input, verify the projection numerically against `(4/5, 8/5)` within floating-point tolerance, and check repeated manual operation switching. Removed temporary `console.debug` instrumentation.
- Modified for this checkpoint: `e2e/math-input.spec.ts`, `src/features/vectors/components/BasicVectorCalculator.tsx` (debug instrumentation cleanup), and this status file. Other pre-existing working-tree edits were preserved.
- Validation: exact Chromium Playwright regression passed (1/1); vector and workspace unit tests passed (18/18 across 3 files); workspace Chromium Playwright passed (3/3).
- Checkpoint limitation at the time: only the Projection vector example was exposed; resolved later in Batch 2 with operation-specific vector example loading.
- Checkpoint next task (completed in Batch 2): audit registered calculator examples, verify expected results, and add focused coverage.

## Phase 21 Batch 2 checkpoint (2026-12-30)

- Added registry-driven example execution tests for every registered determinant, inverse, row-reduction, decomposition, matrix-analysis, vector-operation, and vector-space algorithm. Fixtures include invertible and symmetric-positive-definite matrices, a rectangular matrix for QR/SVD, all vector operation requirements (including 3D cross product), exact rational system inputs, and the supported symbolic expression example.
- Independent checks include det([[1,2],[3,4]]) = -2, its inverse, rank/pivots, vector arithmetic and projection ((4/5),(8/5)), coordinates (2,3), and exact-system solution (2/3,-1/4). Numerical algorithms use tolerance-based assertions.
- Fixed a discovered vector operation defect: orthogonality results are boolean and were incorrectly passed into `Number.isFinite`, causing every orthogonality check to throw. Numeric overflow checks now inspect numeric outputs only; a regression assertion covers the false result for the nonorthogonal fixture.
- The registry-derived coverage matrix now marks example coverage from the registered calculator operation group rather than inferring it from the presence of a Learning Center lesson. Lesson coverage remains a separate field.
- Targeted validation: calculator example and coverage tests plus vector operation tests passed (17/17 across 3 files); calculator example and coverage tests passed again after the coverage source update (5/5 across 2 files).
- Existing UI examples and overwrite confirmation handlers were preserved. The verified Projection example Playwright regression remains unchanged and had passed at the previous checkpoint.
- Checkpoint next task (completed in Batch 3): finish contextual result explanations, supported autocomplete/templates, and Learning Center links.

## Phase 21 Batch 3 checkpoint (2026-12-30)

- Improved symbolic suggestion matching to handle variable prefixes without case sensitivity. Kept suggestions limited to parser-supported Greek variable names and identifiers already present in the expression; no unsupported functions were introduced.
- Replaced the misleading symbolic “Scientific number” template (`1e-5`, where `e` is a variable in this parser) with a supported `10^5` power template. Extended capability tests to fill symbolic placeholders and parse every completed symbolic template.
- Vector results now use the selected operation’s existing hint and Learning Center lesson mapping, state the floating-point/tolerance limitation, and no longer send every vector-valued result to the Projection lesson.
- Decomposition results now state floating-point and tolerance verification limits and link to their relevant lessons. Eigen analysis now explains numerical approximation/convergence constraints and links to its lesson. Matrix calculator results label floating-point output and use the registry lesson map for algorithm links.
- Targeted validation: calculator, vector-assistance, and math-input tests passed (7/7); Chromium autocomplete and vector example workflows passed (3/3); `npm run lint` passed.
- Checkpoint next task (completed in Batch 4): run comprehensive unit, lint, build, browser, accessibility, mobile, and bundle checks.

### Phase 21 implementation files

- `src/features/vectors/examples.ts`, `BasicVectorCalculator.tsx`, `VectorResult.tsx`, and `src/core/vectors/operations/algorithms.ts` for operation examples, result assistance, and boolean overflow validation.
- `src/features/decompositions/components/MatrixWorkbench.tsx`, `MatrixResultView.tsx`, `src/features/eigenvalues/components/EigenResultView.tsx`, and `src/features/systems/pages/SystemsPage.tsx` for prerequisite-aware examples and method/result help.
- `src/features/calculators/coverage.ts`, `calculatorExamples.test.ts`, `components/CalculationResultPanel.tsx`, and `e2e/math-input.spec.ts` for registry coverage, independent fixtures, links, and browser regressions.
- `src/shared/mathInput/capabilities.ts`, `capabilities.test.ts`, and `SymbolicExpressionInput.tsx` for parser-supported templates and completion.
- `README.md`, `FINAL_AUDIT.md`, and `DEVELOPMENT_STATUS.md` contain user-facing capabilities, audit results, and the checkpoint.

## Final Phase 21 validation (2026-12-30)

- Batch 2: added method-compatible example fixtures and coverage for all 42 registered algorithms, basic matrix runners, exact rational systems, symbolic input, rectangular QR/SVD, rank-deficient matrix analysis, and vector prerequisites. The UI now loads a selected operation’s vector example, prerequisite-specific matrix workbench examples, and a fraction-based exact system example. Overwrite confirmation remains active and E2E handlers accept dialogs explicitly.
- Independent results verified: determinant -2 and inverse for [[1,2],[3,4]]; matrix addition/subtraction/multiplication/transpose; rank and null-space basis; rectangular QR/SVD reconstruction; vector arithmetic, norm, unit/normalized vector, angle, distance, projection, orthogonal component, and orthogonality; vector-space coordinates (2,3); exact system solution (2/3,-1/4); symbolic cancellation to x+1.
- Fixed newly discovered orthogonality calculation rejection: boolean outputs no longer enter numeric finite checks.
- Batch 3: operation-specific vector result explanations and lessons; numerical limitations and Learning Center links for decompositions/eigen results and matrix calculator results; case-insensitive parser-backed symbolic suggestions; removed misleading symbolic scientific-notation template and tested completed templates.
- Batch 4: keyboard/autocomplete/overwrite confirmation E2E, Axe audits, mobile viewport, both themes, worker, persistence, export, production routes. Coverage matrix remains generated from registries on Help and is guarded by registry coverage tests.
- Final validation after implementation: `npm test -- --run` passed (189 tests across 26 files); lint passed; production build passed; development Chromium passed 104 with 2 production-only skips; production-preview Chromium passed 105 with 1 development-only skip; Firefox and WebKit representative tests passed (1 each).
- Bundle baseline from the prior comparable checkpoint: main JS 489.12 kB raw / 151.55 kB gzip. Final: 507.85 kB / 156.24 kB gzip (+18.73 kB raw, +4.69 kB gzip). Lazy assistance remains 1.43 kB / 0.70 kB gzip; worker remains 43.25 kB. Build emits the existing >500 kB main-chunk warning. Sitemap generation is skipped because `VITE_SITE_URL` is unset.
- Automated accessibility passed the existing scoped Axe checks; keyboard examples and screen size/theme flows passed. Actual 200% browser zoom and manual assistive-technology testing were not completed because the Computer Use runtime was unavailable (`native pipe` connection failed); no screen reader was available through the test environment.
- Phase 21 status: implementation complete; remaining validation limitations are documented above. No new phase is proposed.
- Next actionable task: before a public release, run a manual 200% browser zoom and screen-reader review on an available desktop/browser, then complete the pre-existing deployment-domain and host-header checks listed in `FINAL_AUDIT.md`.

## Release preparation checkpoint (2026-12-30)

- Verified repository deployment settings: Node 22.12.0 `.nvmrc`, CI consumes that version file, build is `npm run build`, output is `dist/`, Cloudflare Pages SPA fallback and nested static asset 404 pattern exist, and `_headers` defines security/cache policy. Existing production-preview E2E verified direct route/refresh, same-origin requests, local SVD worker, exports, and workspace persistence.
- `VITE_SITE_URL` remains unset intentionally; the actual production HTTPS origin is unknown. Canonical/OG/structured data URLs and sitemap are generated only from that configured origin. The local build skipped sitemap generation. Private workspace/history/saved-matrix routes remain excluded/noindex.
- Investigated the >500 kB warning: initial JS is 507.85 kB raw / 156.24 kB gzip, 7.85 kB raw over default; worker is 43.25 kB. No low-risk code split was justified and the warning threshold was not raised.
- Confirmed no temporary `console.debug` or secret-like matches in reviewed app/config files. Preserved pre-existing untracked `artifacts/` (Phase 16 sample exports and screenshots); Vite does not copy it into `dist/`.
- Added `RELEASE_CHECKLIST.md` with completed and pending checks, domain/Sitemap configuration, live header/route smoke checks, search submission, and rollback steps.
- Actual browser zoom and manual screen-reader review remain unavailable; the computer-use helper reported that its native pipe could not connect. Existing automated checks remain documented as scoped.
- Release status: **READY WITH DOCUMENTED LIMITATIONS** for staging review; public release is pending actual zoom/screen-reader review and live origin/header/sitemap/smoke validation. No deployment, push, or release tag was created.
- Next actionable task: after the intended production HTTPS domain is selected and available, set `VITE_SITE_URL`, build and deploy only with authorization, then complete every pending live check in `RELEASE_CHECKLIST.md`. Before that, perform the manual accessibility checks on an available desktop/browser and screen reader.

## GitHub preparation checkpoint (2026-12-30)

- Current branch is `main`, with no remotes or upstream. The repository contains the existing Phase 21/release-preparation working tree plus this checkpoint; no changes were reset, committed, pushed, or published. Latest existing commit is `49c7942` (`Initial commit`).
- `.gitignore` now covers local env files (except `.env.example`), dependencies/build output, temporary files, test/cache output, Playwright artifacts, editor files, and OS files. The blank `.env.example` is safe as a public template. Existing `artifacts/` is preserved and must be reviewed before staging; Vite does not publish it.
- Pattern-based scan of tracked files, working tree, and available Git history found no secret matches or machine-specific paths in public docs. `npm audit` found zero vulnerabilities. This is a pattern scan, not a guarantee against every secret format.
- An MIT `LICENSE` exists. Confirm its attribution and existing Git author metadata are appropriate for publication; no license or owner information was changed. Installed package metadata has declared licenses; retain third-party notices as required.
- Validation after `npm ci`: 189 unit tests passed (26 files), lint passed, build passed (507.85 kB raw / 156.24 kB gzip initial JS; existing Vite warning), and `npm audit` found zero vulnerabilities. CI workflow and prior dev/preview Chromium plus Firefox/WebKit results remain as recorded above. `npm ci` did not intentionally change dependencies.
- README clarifies install/test/audit, current bundle size, Cloudflare setup, privacy, license, and release checklist. `.env.example` documents the intentionally unset real site origin.
- Next actionable task: review all intended working-tree changes and each preserved artifact, confirm MIT attribution, then create/connect a private GitHub repository and stage/commit/push only after that review. Verify GitHub Actions. Keep `VITE_SITE_URL` unset until the actual HTTPS origin is chosen; deployment and live release checks remain pending.

## Step 23 checkpoint — GitHub and Cloudflare staging preparation (2026-12-30)

- Current Git state: branch `main` tracks configured `origin/main`. GitHub reports the remote is public. The owner authorized commit/push and confirmed license attribution; local release-preparation commit `e8383bb` was created. It is pending push while the owner chooses whether to publish the new work publicly or authorize changing repository visibility. No deployment occurred.
- Existing artifacts were inventoried (36 files: screenshots, PDFs, CSV/JSON/Markdown/TeX/text fixtures). Previous pattern-based scans found no secret or private-path matches. Preserve the files; review individually before any staging.
- License attribution and current commit author metadata were confirmed by the owner. No Cloudflare account integration capable of deploying this Git repository is available in this environment. No actual staging/production URL is configured.
- Cloudflare Pages config remains `main`, `npm run build`, `dist`, Node 22.12.0, no backend/database/server compute. Local production behavior is covered by previous preview E2E evidence; no live Cloudflare behavior has been verified.
- Staging must use a real HTTPS preview origin for `VITE_SITE_URL`; protect preview deployments with Cloudflare Access and verify their `X-Robots-Tag: noindex` response header before sharing. Confirm the actual staging sitemap, canonical/OG/structured-data URLs and private-route exclusions. Production environment must use its separately approved real HTTPS origin.
- Exact next actionable task: choose whether the existing public GitHub repository should be changed to private or whether these changes may be pushed publicly, and determine whether pushing `main` would automatically deploy an already-connected Pages project. Obtain deployment authorization before such a push. Then verify Actions, deploy a protected preview, configure its actual `VITE_SITE_URL`, and run staging smoke checks. No Step 24 audit can claim live results before an actual deployment exists.
