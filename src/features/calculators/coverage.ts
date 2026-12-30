import { determinantRegistry } from '../../core/algorithms/determinant/registry';
import { inverseRegistry } from '../../core/algorithms/inverse/registry';
import { rowReductionRegistry } from '../../core/algorithms/row-reduction/registry';
import { matrixAnalysisAlgorithms } from '../../core/decompositions/analysis';
import { decompositionRegistry } from '../../core/decompositions/registry';
import { vectorOperationAlgorithms } from '../../core/vectors/operations/algorithms';
import { vectorSpaceAlgorithms } from '../../core/vectors/space/algorithms';

export interface CalculatorCoverageRow { readonly id: string; readonly label: string; readonly algorithmHelp: boolean; readonly example: boolean; readonly learnLesson?: string; }

const verifiedExampleOperations = new Set(['determinant', 'inverse', 'row-reduction', 'decomposition', 'analysis', 'vector-operation', 'vector-space']);

const lessons: Readonly<Record<string, string>> = {
  'determinant.cofactor-expansion': 'cofactor-expansion', 'determinant.row-reduction': 'determinant-properties', 'determinant.lu': 'determinant-properties',
  'inverse.gauss-jordan': 'gauss-jordan-inverse', 'inverse.adjugate': 'adjugate-inverse', 'inverse.lu': 'invertible-matrices',
  'row-reduction.ref': 'ref', 'row-reduction.rref': 'rref', 'row-reduction.gaussian': 'gaussian-elimination', 'row-reduction.gauss-jordan': 'gauss-jordan-elimination',
  'decomposition.lu-no-pivot': 'lu-decomposition', 'decomposition.lu-partial-pivot': 'lu-decomposition', 'decomposition.qr-mgs': 'qr-decomposition', 'decomposition.qr-householder': 'qr-decomposition', 'decomposition.cholesky': 'cholesky-decomposition', 'decomposition.svd-jacobi': 'singular-value-decomposition',
  'analysis.rank': 'matrix-rank', 'analysis.null-space': 'null-space', 'analysis.column-space': 'column-space', 'analysis.row-space': 'row-space', 'analysis.norms': 'matrix-norms', 'analysis.structure': 'orthogonality', 'analysis.condition-number': 'condition-number',
  'vector.add': 'introduction-to-vectors', 'vector.subtract': 'introduction-to-vectors', 'vector.scale': 'introduction-to-vectors', 'vector.dot': 'dot-product', 'vector.cross': 'cross-product', 'vector.magnitude': 'vector-norms', 'vector.unit': 'vector-norms', 'vector.normalize': 'vector-norms', 'vector.angle': 'dot-product', 'vector.distance': 'vector-norms', 'vector.projection': 'projection', 'vector.orthogonal-component': 'projection', 'vector.orthogonality': 'orthogonality',
  'vector-space.independence': 'linear-independence', 'vector-space.dependence': 'linear-independence', 'vector-space.span': 'span', 'vector-space.basis': 'basis-and-dimension', 'vector-space.dimension': 'basis-and-dimension', 'vector-space.coordinates': 'basis-and-dimension',
};

export function getCalculatorLesson(algorithmId: string | undefined): string | undefined {
  return algorithmId ? lessons[algorithmId] : undefined;
}

export function getCalculatorCoverage(): CalculatorCoverageRow[] {
  const registered = [
    ...determinantRegistry.forOperation('determinant'), ...inverseRegistry.forOperation('inverse'), ...rowReductionRegistry.forOperation('row-reduction'),
    ...decompositionRegistry.forOperation('decomposition'), ...matrixAnalysisAlgorithms,
    ...vectorOperationAlgorithms, ...vectorSpaceAlgorithms,
  ];
  return registered.map((algorithm) => ({ id: algorithm.descriptor.id, label: algorithm.descriptor.name, algorithmHelp: Boolean(algorithm.descriptor.description), example: verifiedExampleOperations.has(algorithm.descriptor.operation), learnLesson: lessons[algorithm.descriptor.id] }));
}
