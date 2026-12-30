import { Activity, ArrowLeftRight, Binary, Blocks, BookOpen, Braces, Calculator, CheckSquare, CircleDot, Columns3, Columns4, Database, FunctionSquare, History, Layers3, Network, ScanLine, Sigma, Square, Table2, type LucideIcon } from 'lucide-react';

export interface FeatureDefinition { readonly label: string; readonly path: string; readonly description: string; readonly intro: string; readonly icon: LucideIcon; readonly group: string; }

export const featureCatalog: readonly FeatureDefinition[] = [
  { label: 'Dashboard', path: '/', description: 'Your linear algebra workspace', intro: 'A clear starting point for your matrix work.', icon: Activity, group: 'General' },
  { label: 'Learn', path: '/learn', description: 'Lessons, examples, and guided practice', intro: 'Learn linear algebra through worked examples and interactive practice.', icon: BookOpen, group: 'Learn' },
  { label: 'Symbolic Mathematics', path: '/symbolic', description: 'Exact expressions and symbolic matrix operations', intro: 'Simplify polynomial expressions and explore symbolic matrix operations with domain restrictions.', icon: Sigma, group: 'Matrix Calculations' },
  { label: 'Visualizations', path: '/visualizations', description: 'Interactive geometric explanations', intro: 'Explore vectors, matrix transformations, determinants, eigenvectors, systems, and SVD geometrically.', icon: ScanLine, group: 'Learn' },
  { label: 'Workspace', path: '/workspace', description: 'Local storage and privacy settings', intro: 'Manage the data stored in this browser.', icon: Database, group: 'General' },
  { label: 'History', path: '/history', description: 'Previous calculations', intro: 'Review and restore recent calculations.', icon: History, group: 'General' },
  { label: 'Saved Matrices', path: '/saved-matrices', description: 'Saved matrices and vectors', intro: 'Manage matrices saved in this browser.', icon: Table2, group: 'General' },
  { label: 'Addition', path: '/operations/addition', description: 'Add corresponding entries', intro: 'Combine matrices of matching dimensions.', icon: ArrowLeftRight, group: 'Basic Matrix Operations' },
  { label: 'Subtraction', path: '/operations/subtraction', description: 'Subtract corresponding entries', intro: 'Compare matrices with element-wise subtraction.', icon: ArrowLeftRight, group: 'Basic Matrix Operations' },
  { label: 'Multiplication', path: '/operations/multiplication', description: 'Compose transformations', intro: 'Multiply compatible matrices.', icon: Blocks, group: 'Basic Matrix Operations' },
  { label: 'Transpose', path: '/operations/transpose', description: 'Exchange rows and columns', intro: 'Reflect matrix entries across the main diagonal.', icon: Table2, group: 'Basic Matrix Operations' },
  { label: 'Matrix Properties', path: '/operations/properties', description: 'Check structure and properties', intro: 'Inspect symmetry, triangular structure, identity, and related properties.', icon: CheckSquare, group: 'Basic Matrix Operations' },
  { label: 'REF', path: '/row-reduction/ref', description: 'Row echelon form', intro: 'Reduce a matrix to row echelon form.', icon: ScanLine, group: 'Row Reduction' },
  { label: 'RREF', path: '/row-reduction/rref', description: 'Reduced row echelon form', intro: 'Reduce a matrix to its unique reduced row echelon form.', icon: ScanLine, group: 'Row Reduction' },
  { label: 'Gaussian Elimination', path: '/row-reduction/gaussian-elimination', description: 'Forward elimination with pivots', intro: 'Use pivoting and forward row operations.', icon: ScanLine, group: 'Row Reduction' },
  { label: 'Gauss-Jordan', path: '/row-reduction/gauss-jordan', description: 'Eliminate above and below pivots', intro: 'Use Gauss-Jordan elimination to reach reduced form.', icon: ScanLine, group: 'Row Reduction' },
  { label: 'Determinant', path: '/determinant', description: 'Scale, orientation & area', intro: 'Choose a determinant method and inspect its calculation.', icon: Binary, group: 'Matrix Calculations' },
  { label: 'Linear Systems', path: '/systems', description: 'Solve and classify equations', intro: 'Solve exact and numerical linear systems with step-by-step verification.', icon: FunctionSquare, group: 'Matrix Calculations' },
  { label: 'Inverse', path: '/inverse', description: 'Undo a transformation', intro: 'Calculate and verify a matrix inverse using selectable methods.', icon: Blocks, group: 'Matrix Calculations' },
  { label: 'Rank', path: '/analysis/rank', description: 'Count independent pivots', intro: 'Determine matrix rank from its reduced echelon form.', icon: Sigma, group: 'Matrix Calculations' },
  { label: 'Vector Operations', path: '/vectors', description: 'Lengths, products & angles', intro: 'Explore vector calculations and geometric relationships.', icon: Network, group: 'Vector Mathematics' },
  { label: 'Vector Spaces', path: '/vector-spaces', description: 'Span, basis & coordinates', intro: 'Explore vector spaces through RREF-backed calculations.', icon: Layers3, group: 'Vector Mathematics' },
  { label: 'Linear Independence', path: '/linear-independence', description: 'Test vector dependence', intro: 'Determine whether a set of vectors is independent.', icon: CircleDot, group: 'Vector Mathematics' },
  { label: 'Eigenvalues', path: '/eigenvalues', description: 'Invariant directions', intro: 'Calculate eigenvalues and their eigenspaces.', icon: FunctionSquare, group: 'Eigen Analysis' },
  { label: 'Eigenvectors', path: '/eigenvectors', description: 'Solve eigenspaces', intro: 'Inspect eigenvectors and verify their eigenvalue equations.', icon: FunctionSquare, group: 'Eigen Analysis' },
  { label: 'Diagonalization', path: '/diagonalization', description: 'Build and verify P D P⁻¹', intro: 'Check whether a matrix has a real eigenbasis.', icon: Square, group: 'Eigen Analysis' },
  { label: 'LU', path: '/decomposition/lu', description: 'Pivoted and unpivoted factors', intro: 'Factor a square matrix into permutation, lower, and upper factors.', icon: Layers3, group: 'Decomposition' },
  { label: 'QR', path: '/decomposition/qr', description: 'Orthogonal triangular factors', intro: 'Compare Modified Gram-Schmidt and Householder QR.', icon: Columns3, group: 'Decomposition' },
  { label: 'Cholesky', path: '/decomposition/cholesky', description: 'Symmetric positive-definite factorization', intro: 'Factor a symmetric positive-definite matrix.', icon: Braces, group: 'Decomposition' },
  { label: 'SVD', path: '/decomposition/svd', description: 'Singular values and vectors', intro: 'Compute a numerical singular value decomposition.', icon: Columns4, group: 'Decomposition' },
  { label: 'Null Space', path: '/analysis/null-space', description: 'Solve A x = 0', intro: 'Find free variables and a basis for the null space.', icon: Network, group: 'Advanced Analysis' },
  { label: 'Column Space', path: '/analysis/column-space', description: 'Original pivot columns', intro: 'Build a column-space basis from original pivot columns.', icon: Columns3, group: 'Advanced Analysis' },
  { label: 'Row Space', path: '/analysis/row-space', description: 'Independent echelon rows', intro: 'Identify a basis for the row space.', icon: Table2, group: 'Advanced Analysis' },
  { label: 'Matrix Norms', path: '/analysis/norms', description: 'Frobenius, one, infinity & spectral', intro: 'Compare common matrix norms and their calculations.', icon: Calculator, group: 'Advanced Analysis' },
];

export const navigationGroups = [...new Set(featureCatalog.map((feature) => feature.group))].map((group) => ({ group, items: featureCatalog.filter((feature) => feature.group === group) }));
