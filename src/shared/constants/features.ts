import { Activity, ArrowLeftRight, Binary, Blocks, FunctionSquare, Layers3, Network, ScanLine, type LucideIcon } from 'lucide-react';

export interface FeatureDefinition { readonly label: string; readonly path: string; readonly description: string; readonly intro: string; readonly icon: LucideIcon; readonly group: 'workspace' | 'explore'; }

export const featureCatalog: readonly FeatureDefinition[] = [
  { label: 'Overview', path: '/', description: 'Your linear algebra workspace', intro: 'A clear starting point for your matrix work.', icon: Activity, group: 'workspace' },
  { label: 'Matrix operations', path: '/operations', description: 'Add, multiply & transform', intro: 'Build a foundation for working with matrix arithmetic and transformations.', icon: ArrowLeftRight, group: 'workspace' },
  { label: 'REF / RREF', path: '/row-reduction', description: 'Row echelon forms', intro: 'Explore row reduction and the structure revealed by echelon forms.', icon: ScanLine, group: 'workspace' },
  { label: 'Determinant', path: '/determinant', description: 'Scale, orientation & area', intro: 'Study determinants and what they tell us about linear transformations.', icon: Binary, group: 'workspace' },
  { label: 'Matrix inverse', path: '/inverse', description: 'Undo a transformation', intro: 'Understand invertibility and the role of inverse matrices.', icon: Blocks, group: 'workspace' },
  { label: 'Vector operations', path: '/vectors', description: 'Work in vector spaces', intro: 'Explore vector operations and the spaces they inhabit.', icon: Network, group: 'explore' },
  { label: 'Eigenvalues & vectors', path: '/eigenvalues', description: 'Invariant directions', intro: 'Discover directions preserved by a transformation and their scale factors.', icon: FunctionSquare, group: 'explore' },
  { label: 'Decomposition', path: '/decomposition', description: 'Factor a matrix', intro: 'Learn how matrix factorizations reveal useful structure.', icon: Layers3, group: 'explore' },
  { label: 'Matrix analysis', path: '/analysis', description: 'Rank, spaces & structure', intro: 'Investigate rank, null space, column space, and row space.', icon: Activity, group: 'explore' },
];
