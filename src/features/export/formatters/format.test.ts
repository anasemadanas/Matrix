import { describe, expect, it } from 'vitest';
import { formatCsv, formatJson, formatLatex, formatMarkdown, formatPlain } from './format';
import { rational } from '../../../core/exact/rational';

const fixture = { title: 'Determinant', operationId: 'matrix.determinant', arithmeticMode: 'Exact rational', inputs: [{ label: 'A', value: [[rational(1n, 2n), 'x']] }], result: 'x/2', steps: [{ number: 1, operation: 'Expand', explanation: 'Use first row.', notation: 'det(A)', after: [[1, 2]] }], verification: 'Passed', warnings: ['Approximation warning'], assumptions: ['x ≠ 0'] };
describe('calculation export formatters', () => {
  it('serializes exact rationals as fraction strings and emits a versioned JSON shape', () => { const result = JSON.parse(formatJson(fixture)) as { schemaVersion: number; inputs: { value: string[][] }[] }; expect(result.schemaVersion).toBe(1); expect(result.inputs[0]!.value[0]![0]).toBe('1/2'); });
  it('builds safe matrix LaTeX with fractions and escaped user content', () => { const tex = formatLatex({ ...fixture, inputs: [{ label: 'A_%', value: [['1/2', 'x&y']] }] }, true); expect(tex).toContain('\\begin{bmatrix}\\frac{1}{2} & x\\&y\\end{bmatrix}'); expect(tex).toContain('\\documentclass{article}'); expect(tex.indexOf('\\section*{Determinant}')).toBeLessThan(tex.indexOf('\\[\\begin{aligned}')); });
  it('quotes CSV fields and neutralizes spreadsheet formulas', () => { expect(formatCsv({ title: 'A', operationId: 'matrix.result', result: [['=1+1', 'a,"b"'], [-2, 'x']] })).toBe('"\'=1+1","a,""b"""\r\n"-2","x"'); });
  it('keeps exact vector entries as fraction strings in CSV', () => { expect(formatCsv({ title: 'x', operationId: 'system.solve', result: ['1/2', '-7/9'] })).toBe('"1/2"\r\n"-7/9"'); });
  it('renders readable Markdown and plain text with assumptions and warnings', () => { expect(formatMarkdown(fixture)).toContain('> Warning: Approximation warning'); const plain = formatPlain(fixture); expect(plain).toContain('1/2'); expect(plain).toContain('Assumption: x ≠ 0'); expect(plain).toContain('det(A)'); });
  it('rejects CSV for a scalar result and oversized JSON', () => { expect(() => formatCsv({ title: 'x', operationId: 'scalar', result: 2 })).toThrow(/matrix or vector/); expect(() => formatJson({ title: 'x', operationId: 'x', result: 'a'.repeat(2_000_001) })).toThrow(/2 MB/); });
});
