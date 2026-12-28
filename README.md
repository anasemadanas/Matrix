# Matrix Workspace

A browser based workspace for linear algebra and matrix computation. Phases 1 through 7 provide the application foundation, matrix engine, row reduction, determinant and inverse methods, vector mathematics, and eigenvalue analysis. Other advanced topics remain future work.

## Technology

- React 19 and TypeScript 7 in strict mode
- Vite 8 and React Router 7
- Tailwind CSS 4 (Vite plugin) and custom theme tokens
- Lucide React
- Vitest, jsdom, and React Testing Library

## Getting started

```sh
npm install
npm run dev
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Run strict TypeScript project checks and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run Oxlint |

## Architecture

```text
src/
├── app/                 # Router and application layouts
├── core/
│   ├── algorithms/      # Extensible algorithm contracts and registry
│   ├── matrix/          # Matrix model, validation, factories, operations, and properties
│   ├── vectors/         # Vector operations and RREF-based vector-space analysis
│   └── solutions/       # UI-independent solution step contracts
├── features/            # Dashboard and dedicated route pages
├── shared/              # Reusable UI and feature catalog
├── test/                # Test setup
├── index.css            # Theme tokens, shared styles, responsive layout
└── main.tsx             # Application entry point
```

The application shell owns navigation and theme state. Route pages own their feature introduction. Shared components are independent of individual features. `core` is framework independent and does not import React or UI code. Matrix calculations use project-owned TypeScript logic; no mathematics library or backend is used.

## Matrix engine (Phase 2)

The core provides matrix creation and deep cloning, zero and identity factories, validation, addition, subtraction, multiplication, scalar multiplication, transpose, tolerance-aware equality, and trace. Matrix property checks include square, symmetric, skew-symmetric, identity, diagonal, upper/lower triangular, zero, and orthogonal. Inputs are readonly by contract and operations return new matrices. Invalid matrices, dimensions, scalar values, or incompatible operations raise `MatrixError` with a stable error code.

Add, subtract, multiply, transpose, and scalar multiplication also have `WithSolution` variants. Each records the actual input snapshot(s), operation explanation, and output in the existing solution-step model. These are concise operation summaries; no intermediate arithmetic is fabricated. Floating point comparisons default to an absolute tolerance of `1e-10`.

## Row reduction (Phase 3)

Four separately registered implementations are available in `src/core/algorithms/row-reduction/`: REF, RREF, Gaussian elimination, and Gauss-Jordan elimination. REF performs forward elimination, Gaussian elimination uses partial pivoting, RREF clears entries above and below normalized pivots, and Gauss-Jordan exposes that reduced procedure as its own algorithm. Each returns the resulting matrix, rank, zero-based pivot column indices, and a solution trace. The tolerance can be supplied on `RowReductionInput` and defaults to `1e-10`.

Every recorded row swap, row scaling, and row replacement includes its operation type, notation, before/after snapshots, and pivot metadata. Skipped columns and already-zero entries do not create artificial steps. Inputs are copied before reduction. A tolerance-level pivot is treated as zero; row-replacement arithmetic cleans residual values within tolerance.

## Determinants (Phase 4)

`src/core/algorithms/determinant/` contains three independently selectable `MatrixAlgorithm` implementations registered by `determinantRegistry`: recursive cofactor expansion, Gaussian row reduction, and LU decomposition with partial pivoting. Pass `{ matrix, tolerance }` to any method. Cofactor expansion additionally accepts `expansion: 'first-row' | 'auto' | { axis: 'row' | 'column'; index: number }`; selected row and column indices are one-based. Auto mode chooses the row or column with the fewest nonzero entries, then recursively uses this strategy for nonzero terms.

All methods return a `DeterminantResult` with value, method ID, copied original matrix, intermediate matrices, solution steps, warnings, and a final explanation. LU additionally returns L, U, P, and swap count, satisfying `P·A = L·U`. Cofactor steps show signs, coefficients, minors, recursive values, and term sums. Row reduction records the determinant sign of swaps and the determinant-preserving effect of row replacements. Tolerance defaults to `1e-10`; pivot-based methods treat pivots at or below it as zero and report a warning for nonzero candidates in that range. Cofactor expansion retains the actual value and reports when a nonzero determinant lies within tolerance.

## Matrix inverse (Phase 5)

`src/core/algorithms/inverse/` provides separately registered Gauss-Jordan, adjugate, and LU inverse methods. All accept `{ matrix, tolerance }`, reject non-square matrices, and return an `InverseResult` with a nullable inverse, selected method, intermediate matrices, full solution trace, warnings, explanation, and independent verification data.

Gauss-Jordan reduces `[A | I]` using partial pivoting and records pivot selection, row swaps, normalization, elimination, and extraction. The adjugate implementation records the determinant, every minor determinant and signed cofactor, the cofactor matrix transpose, and division by the determinant. LU reuses the pivoted LU determinant factorization, then solves `L·y = P·eⱼ` and `U·x = y` for each identity column. `verifyInverse` is independent of those algorithms and checks both `A·A⁻¹ ≈ I` and `A⁻¹·A ≈ I` using the configured absolute tolerance.

If a method detects a singular or tolerance-level pivot/determinant, it returns `inverseMatrix: null` with an explanation and warning rather than fabricating an inverse. The default tolerance is `1e-10`; this absolute threshold can classify a mathematically invertible but ill-scaled matrix as numerically near-singular. Set tolerance to `0` when exact nonzero pivots should be retained, while recognizing that floating-point arithmetic still applies.

## Vector mathematics (Phase 6)

The framework-independent vector model is `Vector = readonly number[]`, supporting any positive dimension and finite integer, decimal, and negative components. Independent operations under `src/core/vectors/operations/` provide addition, subtraction, scalar multiplication, dot and 3D cross products, magnitude, unit vector, normalization, angle, distance, projection, orthogonal component (the rejection from a direction), and tolerance-aware orthogonality checks. Zero-vector normalization, undefined zero-vector angles, incompatible dimensions, and invalid cross-product dimensions report meaningful errors.

Vector-space operations in `src/core/vectors/space/` reuse the registered RREF algorithm: independence, dependence, span dimension, basis extraction, and coordinates relative to an independent basis. Vectors are arranged as columns; pivot columns select original vectors for the basis. Coordinate calculation reduces the basis matrix augmented with the target vector and reports when the target is outside the span. Basic operations are registered in `vectorOperationRegistry`; vector-space algorithms are registered in `vectorSpaceRegistry` using the existing `MatrixAlgorithm` and `AlgorithmRegistry` contracts.

The `/vectors` page has separate vector-calculation and vector-space panels, reusable dynamic component inputs, and a shared result/solution display. The UI allows dimensions 1 through 12; the core model itself has no fixed dimension limit. Orthogonal component is defined as `v - projᵤ(v)`, while projection returns the component parallel to `u`.

## Eigenvalues and diagonalization (Phase 7)

`src/core/eigen/` implements the characteristic polynomial with Faddeev–LeVerrier, 2×2 quadratic roots, 3×3 cubic roots, and shifted QR iteration for larger matrices. QR uses Householder reduction to upper Hessenberg form, Wilkinson shifts, 1×1 deflation, and 2×2 real-Schur block extraction. Results are explicitly numerical approximations and include algebraic/geometric multiplicities, eigenspace bases, eigenvalue sum/product, convergence history, and warnings. Eigenvalue methods are registered in `eigenvalueRegistry`; eigenspace calculation has its own `eigenvectorRegistry` entry, and diagonalization analysis is registered in `diagonalizationRegistry`.

Real eigenspaces reuse the shared RREF implementation; complex eigenvalues use complex row reduction. Each eigenvector is checked against `A·v = λv`. Real diagonalization is attempted when a full real eigenbasis exists, then `P·D·P⁻¹` is independently checked. Complex eigenpairs are supported, but complex-valued diagonalization matrices are not currently constructed and are reported as `unsupported-complex`. The characteristic-polynomial method is available through 3×3; QR is available for larger matrices and can also be selected for small matrices. QR reports a warning and remaining approximations if its iteration limit is reached.

## Decomposition and matrix analysis (Phase 8)

`src/core/decompositions/` adds separately registered Doolittle LU without pivoting, partial-pivot LU (reusing the determinant engine's `P·A = L·U` factors), modified Gram-Schmidt QR, Householder QR, Cholesky, and one-sided Jacobi SVD. LU and QR accept rectangular inputs where applicable; no-pivot LU and Cholesky require square matrices. Cholesky reports failure for nonsymmetric or non-positive-definite inputs. Decomposition results include factors, steps, warnings, and a reconstruction residual; unsupported or unconverged results are not marked verified.

The Jacobi SVD returns thin U, Σ, and V factors with `A ≈ UΣVᵀ`, singular values, a tolerance-based rank estimate, iteration count, and low-rank approximation support. It uses cyclic one-sided column rotations and can be limited using `maxIterations`; a nonconverged result is explicitly marked unsuccessful. Numerical results use a default tolerance of `1e-10`.

Matrix analysis algorithms reuse the existing RREF for rank, null-space bases, column-space bases (selected from the original matrix), row-space bases, and column linear independence. Norms include Frobenius, one, infinity, and spectral norms. Orthogonality is assessed between matrix columns. Spectral condition number uses the largest and smallest returned singular values and reports infinity for a tolerance-rank-deficient matrix. The `/decomposition` and `/analysis` pages expose each method through a selectable workbench with matrix input and solution steps.

The numerical methods use floating-point arithmetic. In particular, one-sided Jacobi SVD is an iterative numerical factorization rather than a symbolic decomposition, and near-zero classification depends on the configured tolerance.

## Design decisions and SOLID

- **SRP:** route shell, dashboard, feature page, matrix input, matrix validation, and registry each have distinct responsibilities.
- **OCP:** algorithms are added through `AlgorithmRegistry.register`; selecting methods does not depend on a central switch.
- **LSP:** implementations can conform to the focused `MatrixAlgorithm<TInput, TOutput>` contract for their operation and data shape.
- **ISP:** algorithm descriptors, execution results, and solution steps expose only the information relevant to those contracts.
- **DIP:** consumers can depend on the algorithm interface and receive implementations through registration; the mathematical core stays independent of React.

`SolutionStep` is a UI-independent snapshot contract. `AlgorithmRegistry` rejects duplicate IDs and supports lookup by ID or operation. Different operations can use distinct input/output types through the generic algorithm contract. Phase 2 adds optional input snapshots to steps while retaining the prior `before` and `after` fields.

## Adding a feature

1. Create a folder under `src/features/<feature-name>/` and place the route page in `pages/`.
2. Add one entry to `src/shared/constants/features.ts` with its label, route, description, icon, and group.
3. Add the feature page element in `src/app/router.tsx` if the page needs specialized UI; the current shared introduction page covers the initial feature routes.
4. Add focused shared components only when multiple features need them. Keep algorithms and validation in `src/core` or feature services, never in presentation components.

## Registering a future algorithm

Implement `MatrixAlgorithm<YourInput, YourOutput>` with a stable descriptor, operation-specific `validate`, and `execute` methods. Return the value and a `Solution` whose ordered `SolutionStep` entries explain the actual operations. Register the implementation with an injected `AlgorithmRegistry` instance. Keep registry construction at the application/service composition boundary and test the algorithm independently. Fundamental operations live under `src/core/matrix/operations/`; the row reduction algorithms are registered in `src/core/algorithms/row-reduction/registry.ts` without editing a central switch.

## Current scope

The nine routes and responsive navigation are in place. Light and dark themes persist locally. The reusable matrix editor supports dimensions up to 10×10, numeric entries, arrow-key navigation, tabular paste, reset, and validation feedback. Core tests cover fundamental matrix and vector operations, row reduction, determinant and inverse methods, vector-space calculations, characteristic polynomials, real and complex eigenpairs, QR iteration, diagonalization, validation, dimensions, tolerance, and solution data. Further advanced topics remain unimplemented.
