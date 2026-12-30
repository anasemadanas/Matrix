export interface VerifiedVectorExample {
  readonly operation: string;
  readonly vectors: readonly (readonly number[])[];
  readonly scalar?: number;
}

export const verifiedVectorExamples: Readonly<Record<string, VerifiedVectorExample>> = {
  'vector.add': { operation: 'vector.add', vectors: [[2, 1], [1, 2]] },
  'vector.subtract': { operation: 'vector.subtract', vectors: [[2, 1], [1, 2]] },
  'vector.scale': { operation: 'vector.scale', vectors: [[2, 1]], scalar: 2 },
  'vector.dot': { operation: 'vector.dot', vectors: [[2, 1], [1, 2]] },
  'vector.cross': { operation: 'vector.cross', vectors: [[1, 2, 3], [4, 5, 6]] },
  'vector.magnitude': { operation: 'vector.magnitude', vectors: [[2, 1]] },
  'vector.unit': { operation: 'vector.unit', vectors: [[2, 1]] },
  'vector.normalize': { operation: 'vector.normalize', vectors: [[2, 1]] },
  'vector.angle': { operation: 'vector.angle', vectors: [[2, 1], [1, 2]] },
  'vector.distance': { operation: 'vector.distance', vectors: [[2, 1], [1, 2]] },
  'vector.projection': { operation: 'vector.projection', vectors: [[2, 1], [1, 2]] },
  'vector.orthogonal-component': { operation: 'vector.orthogonal-component', vectors: [[2, 1], [1, 2]] },
  'vector.orthogonality': { operation: 'vector.orthogonality', vectors: [[2, 1], [1, 2]] },
};
