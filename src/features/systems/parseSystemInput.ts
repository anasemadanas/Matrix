import { parseRational, type Rational } from '../../core/exact/rational';
import { isDecimalLiteral } from '../../shared/mathInput/capabilities';

function withLocation<T>(value: string, label: string, parse: (input: string) => T): T {
  try { return parse(value); }
  catch (cause) { throw new Error(`${label}: ${cause instanceof Error ? cause.message : 'Enter a supported number.'}`); }
}

function parseDecimal(value: string): number {
  if (!isDecimalLiteral(value)) throw new TypeError('Enter a finite integer, decimal, or scientific number such as 1e-5. Use Exact or Auto mode for a fraction.');
  return Number(value);
}

export function parseSystemInput(coefficients: readonly (readonly string[])[], constants: readonly string[], mode: 'decimal'): { a: number[][]; b: number[] };
export function parseSystemInput(coefficients: readonly (readonly string[])[], constants: readonly string[], mode: 'exact' | 'auto'): { a: Rational[][]; b: Rational[] };
export function parseSystemInput(coefficients: readonly (readonly string[])[], constants: readonly string[], mode: 'decimal' | 'exact' | 'auto') {
  const entries = <T,>(parse: (input: string) => T) => ({
    a: coefficients.map((row, rowIndex) => row.map((value, columnIndex) => withLocation(value, `Equation ${rowIndex + 1}, coefficient x${columnIndex + 1}`, parse))),
    b: constants.map((value, rowIndex) => withLocation(value, `Equation ${rowIndex + 1}, constant b`, parse)),
  });
  return mode === 'decimal' ? entries(parseDecimal) : entries(parseRational);
}
