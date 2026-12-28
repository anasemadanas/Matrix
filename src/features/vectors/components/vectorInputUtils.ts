export function resizeVector(values: readonly string[], dimension: number): readonly string[] {
  return Array.from({ length: dimension }, (_, index) => values[index] ?? '');
}

export function parseVector(values: readonly string[], label: string): readonly number[] {
  if (values.some((value) => value.trim() === '' || !Number.isFinite(Number(value)))) throw new Error(`${label}: enter a finite number in every component.`);
  return values.map(Number);
}
