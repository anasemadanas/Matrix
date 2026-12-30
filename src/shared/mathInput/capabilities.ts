export type MathInputContext = 'decimal' | 'rational' | 'symbolic';

export interface MathInputCapability {
  readonly label: string;
  readonly summary: string;
  readonly examples: readonly string[];
  readonly symbols: readonly { readonly label: string; readonly insert: string; readonly accessibleName: string }[];
  readonly templates: readonly { readonly label: string; readonly text: string; readonly selectStart?: number; readonly selectEnd?: number }[];
  readonly suggestions: readonly { readonly trigger: string; readonly text: string; readonly display: string }[];
  readonly calculators: readonly string[];
}

const decimalLiteral = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
export function isDecimalLiteral(input: string): boolean { return decimalLiteral.test(input.trim()) && Number.isFinite(Number(input)); }
export function isIncompleteDecimalLiteral(input: string): boolean { return /^(?:[+-]?|[+-]?\.|[+-]?\d+(?:\.\d*)?[eE][+-]?)$/.test(input.trim()); }

const basicNumericSymbols = [
  { label: '−', insert: '-', accessibleName: 'minus sign' },
  { label: '.', insert: '.', accessibleName: 'decimal point' },
] as const;
const greekSymbols = [
  ['α', 'alpha'], ['β', 'beta'], ['γ', 'gamma'], ['δ', 'delta'], ['θ', 'theta'],
  ['λ', 'lambda'], ['μ', 'mu'], ['σ', 'sigma'], ['φ', 'phi'], ['ω', 'omega'],
] as const;

export const mathInputCapabilities: Readonly<Record<MathInputContext, MathInputCapability>> = {
  decimal: {
    label: 'Decimal number',
    summary: 'Use a signed integer, decimal, or scientific notation. Fractions such as 1/2 need Exact or Auto mode in the system solver.',
    examples: ['-3', '0.25', '1e-5'],
    symbols: [...basicNumericSymbols, { label: 'e', insert: 'e', accessibleName: 'scientific notation exponent' }],
    templates: [{ label: 'Negative', text: '-1' }, { label: 'Decimal', text: '0.5' }, { label: 'Scientific', text: '1e-5' }],
    suggestions: [],
    calculators: ['Matrix, vector, eigen, and decomposition tools', 'Linear Systems in Decimal mode', '2D visualization coordinates'],
  },
  rational: {
    label: 'Exact rational number',
    summary: 'Use an integer, a fraction with integer numerator and denominator, a finite decimal, or scientific notation. A denominator cannot be zero.',
    examples: ['-7/9', '0.125', '1e-5'],
    symbols: [...basicNumericSymbols, { label: '/', insert: '/', accessibleName: 'fraction slash' }, { label: 'e', insert: 'e', accessibleName: 'scientific notation exponent' }],
    templates: [{ label: 'Fraction', text: '1/2', selectStart: 0, selectEnd: 1 }, { label: 'Negative', text: '-1' }, { label: 'Scientific', text: '1e-5', selectStart: 3, selectEnd: 4 }],
    suggestions: [],
    calculators: ['Linear Systems in Exact and Auto modes', 'Exact coefficient input'],
  },
  symbolic: {
    label: 'Symbolic expression',
    summary: 'Supports +, −, *, /, integer powers with ^, parentheses, and implicit multiplication (2x). Identifiers use letters and digits; functions such as sqrt(...) are not supported. pi and e are variable names here, not predefined constants. For 2/3x, write (2/3)*x or 2/(3x) to show your intended grouping.',
    examples: ['x^2', '(x+1)/(x-2)', '2lambda'],
    symbols: [
      { label: '+', insert: '+', accessibleName: 'addition' }, { label: '−', insert: '-', accessibleName: 'subtraction' },
      { label: '×', insert: '*', accessibleName: 'multiplication' }, { label: '÷', insert: '/', accessibleName: 'division' },
      { label: '^', insert: '^', accessibleName: 'power' }, { label: '(', insert: '(', accessibleName: 'open parenthesis' },
      { label: ')', insert: ')', accessibleName: 'close parenthesis' },
      ...greekSymbols.map(([label, name]) => ({ label, insert: name, accessibleName: `${name} variable` })),
    ],
    templates: [
      { label: 'Fraction', text: '()/()', selectStart: 1, selectEnd: 1 },
      { label: 'Power', text: '()^()', selectStart: 1, selectEnd: 1 },
      { label: 'Parentheses', text: '()', selectStart: 1, selectEnd: 1 },
      { label: 'Rational expression', text: '(x+1)/(x-2)' },
      { label: 'Power of ten', text: '10^5' },
    ],
    suggestions: [
      ...greekSymbols.map(([symbol, name]) => ({ trigger: name, text: name, display: `${name} (${symbol})` })),
    ],
    calculators: ['Symbolic expression workspace', 'Symbolic matrix workspace'],
  },
};

export function getMathInputCapability(context: MathInputContext): MathInputCapability { return mathInputCapabilities[context]; }
