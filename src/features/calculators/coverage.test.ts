import { describe, expect, it } from 'vitest';
import { getCalculatorCoverage } from './coverage';

describe('registered calculator assistance coverage', () => {
  it('provides method descriptions and learning links for every registered algorithm', () => {
    const coverage = getCalculatorCoverage();
    expect(coverage.length).toBeGreaterThan(40);
    expect(coverage.every((item) => item.algorithmHelp && item.learnLesson)).toBe(true);
    expect(coverage.filter((item) => !item.example).map((item) => item.id)).toEqual([]);
    expect(new Set(coverage.map((item) => item.id)).size).toBe(coverage.length);
  });
});
