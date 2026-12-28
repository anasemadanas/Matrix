import type { MatrixOperation } from '../interfaces/MatrixAlgorithm';

export class AlgorithmRegistry<T extends { readonly descriptor: { readonly id: string; readonly operation: MatrixOperation } }> {
  private readonly algorithms = new Map<string, T>();

  register(algorithm: T): void {
    const { id } = algorithm.descriptor;
    if (!id.trim()) throw new Error('Algorithm id cannot be empty.');
    if (this.algorithms.has(id)) throw new Error(`Algorithm "${id}" is already registered.`);
    this.algorithms.set(id, algorithm);
  }

  get(id: string): T | undefined { return this.algorithms.get(id); }

  forOperation(operation: MatrixOperation): readonly T[] {
    return [...this.algorithms.values()].filter((item) => item.descriptor.operation === operation);
  }
}
