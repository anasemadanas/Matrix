import { describe, expect, it } from 'vitest';
import { parseRational } from '../../core/exact/rational';
import { parseSymbolicExpression } from '../../core/symbolic/expressions';
import { getMathInputCapability } from './capabilities';
import { normalizePastedMathInput } from './normalizeMathInput';

describe('mathematical input capabilities and normalization', () => {
  it('uses examples accepted by each context parser', () => {
    expect(() => Number(getMathInputCapability('decimal').examples[0])).not.toThrow();
    for (const value of getMathInputCapability('decimal').examples) expect(Number.isFinite(Number(value))).toBe(true);
    for (const value of getMathInputCapability('rational').examples) expect(() => parseRational(value)).not.toThrow();
    for (const value of getMathInputCapability('symbolic').examples) expect(() => parseSymbolicExpression(value)).not.toThrow();
    for (const template of getMathInputCapability('symbolic').templates) {
      const filledTemplate = template.text.replace('()^()', 'x^2').replace('()/()', '(x+1)/(x-2)').replace(/\(\)/g, 'x');
      expect(() => parseSymbolicExpression(filledTemplate), template.label).not.toThrow();
    }
  });

  it('normalizes unambiguous pasted notation without changing exact fraction text', () => {
    expect(normalizePastedMathInput('−1/3', 'rational')).toBe('-1/3');
    expect(normalizePastedMathInput('−1/3', 'symbolic')).toBe('-1/3');
    expect(normalizePastedMathInput('2 × λ² ÷ 3', 'symbolic')).toBe('2 * lambda^2 / 3');
    expect(normalizePastedMathInput('2/3x', 'symbolic')).toBe('2/3x');
    expect(() => parseRational(normalizePastedMathInput('−7/9', 'rational'))).not.toThrow();
    expect(() => parseSymbolicExpression(normalizePastedMathInput('(x+1)/(x-2)', 'symbolic'))).not.toThrow();
  });
});
