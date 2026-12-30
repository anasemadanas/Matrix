import { add, divide, equals, formatRational, multiply, negate, parseRational, rational, type Rational } from '../exact/rational';

export type Polynomial = ReadonlyMap<string, Rational>;
export interface SymbolicExpression { readonly numerator: Polynomial; readonly denominator: Polynomial; readonly restrictions: readonly Polynomial[]; }
export const SYMBOLIC_MAX_INPUT_LENGTH = 512;
export const SYMBOLIC_MAX_TOKENS = 256;
export const SYMBOLIC_MAX_TERMS = 128;
export const SYMBOLIC_MAX_DEGREE = 16;
export const SYMBOLIC_MAX_POWER = 16;
const ZERO = () => rational(0n); const ONE = () => rational(1n);
const empty = (): Polynomial => new Map();
function monomialEntries(key: string): readonly (readonly [string, number])[] { return key ? JSON.parse(key) as [string, number][] : []; }
function monomialKey(entries: ReadonlyMap<string, number>): string { const items = [...entries].filter(([, exponent]) => exponent > 0).sort(([a], [b]) => a.localeCompare(b)); return items.length ? JSON.stringify(items) : ''; }
function monomialMultiply(a: string, b: string): string { const entries = new Map<string, number>(monomialEntries(a)); for (const [variable, exponent] of monomialEntries(b)) entries.set(variable, (entries.get(variable) ?? 0) + exponent); return monomialKey(entries); }
function monomialDivide(a: string, b: string): string { const entries = new Map<string, number>(monomialEntries(a)); for (const [variable, exponent] of monomialEntries(b)) { const next = (entries.get(variable) ?? 0) - exponent; if (next < 0) return a; if (next) entries.set(variable, next); else entries.delete(variable); } return monomialKey(entries); }
function degree(key: string): number { return monomialEntries(key).reduce((sum, [, exponent]) => sum + exponent, 0); }
function checked(terms: Map<string, Rational>): Polynomial { for (const key of terms.keys()) if (degree(key) > SYMBOLIC_MAX_DEGREE) throw new RangeError(`Symbolic polynomial degree exceeded ${SYMBOLIC_MAX_DEGREE}.`); if (terms.size > SYMBOLIC_MAX_TERMS) throw new RangeError(`Symbolic expression exceeded ${SYMBOLIC_MAX_TERMS} terms.`); return terms; }
function polyAdd(a: Polynomial, b: Polynomial): Polynomial { const result = new Map(a); for (const [key, value] of b) { const next = result.has(key) ? add(result.get(key)!, value) : value; if (next.numerator === 0n) result.delete(key); else result.set(key, next); } return checked(result); }
function polyNegate(value: Polynomial): Polynomial { return checked(new Map([...value].map(([key, coefficient]) => [key, negate(coefficient)]))); }
function polyScale(value: Polynomial, scalar: Rational): Polynomial { if (!scalar.numerator) return empty(); return checked(new Map([...value].map(([key, coefficient]) => [key, multiply(coefficient, scalar)]))); }
function polyMultiply(a: Polynomial, b: Polynomial): Polynomial { const result = new Map<string, Rational>(); for (const [leftKey, leftValue] of a) for (const [rightKey, rightValue] of b) { const key = monomialMultiply(leftKey, rightKey); const product = multiply(leftValue, rightValue); result.set(key, result.has(key) ? add(result.get(key)!, product) : product); if (result.get(key)!.numerator === 0n) result.delete(key); if (result.size > SYMBOLIC_MAX_TERMS) throw new RangeError(`Symbolic expression exceeded ${SYMBOLIC_MAX_TERMS} terms.`); } return checked(result); }
function polyPower(value: Polynomial, exponent: number): Polynomial { let result: Polynomial = new Map([['', ONE()]]); let factor = value; let remaining = exponent; while (remaining) { if (remaining % 2) result = polyMultiply(result, factor); remaining = Math.floor(remaining / 2); if (remaining) factor = polyMultiply(factor, factor); } return result; }
function constantPolynomial(value: Rational): Polynomial { return value.numerator ? new Map([['', value]]) : empty(); }
function isZero(value: Polynomial): boolean { return value.size === 0; }
function constantValue(value: Polynomial): Rational | undefined { return value.size === 0 ? ZERO() : value.size === 1 && value.has('') ? value.get('') : undefined; }
function polynomialKey(value: Polynomial): string { return [...value].sort(([a], [b]) => a.localeCompare(b)).map(([key, coefficient]) => `${key}:${formatRational(coefficient)}`).join('|'); }
function mergeRestrictions(...groups: (readonly Polynomial[])[]): readonly Polynomial[] { const result = new Map<string, Polynomial>(); for (const group of groups) for (const restriction of group) if (!isZero(restriction)) result.set(polynomialKey(restriction), restriction); return [...result.values()]; }
function commonMonomial(a: Polynomial, b: Polynomial): string { if (!a.size || !b.size) return ''; const minima = (polynomial: Polynomial) => { const variables = new Set([...polynomial.keys()].flatMap((key) => monomialEntries(key).map(([name]) => name))); const result = new Map<string, number>(); for (const variable of variables) result.set(variable, Math.min(...[...polynomial.keys()].map((key) => new Map(monomialEntries(key)).get(variable) ?? 0))); return result; }; const left = minima(a); const right = minima(b); const shared = new Map<string, number>(); for (const [variable, exponent] of left) { const amount = Math.min(exponent, right.get(variable) ?? 0); if (amount) shared.set(variable, amount); } return monomialKey(shared); }
function exactUnivariateQuotient(dividend: Polynomial, divisor: Polynomial): Polynomial | undefined { if (!divisor.size) return undefined; const variables = new Set([...dividend.keys(), ...divisor.keys()].flatMap((key) => monomialEntries(key).map(([name]) => name))); if (variables.size > 1) return undefined; const name = [...variables][0]; const exp = (key: string) => name ? new Map(monomialEntries(key)).get(name) ?? 0 : 0; const leading = (polynomial: Polynomial) => [...polynomial].sort(([a],[b]) => exp(b)-exp(a))[0]; const divisorLead = leading(divisor); if (!divisorLead) return undefined; let remainder: Polynomial = dividend; let quotient: Polynomial = empty(); for (let iteration=0; !isZero(remainder) && iteration <= SYMBOLIC_MAX_TERMS; iteration += 1) { const remainderLead = leading(remainder)!; if (exp(remainderLead[0]) < exp(divisorLead[0])) return undefined; const exponent = exp(remainderLead[0])-exp(divisorLead[0]); const termKey = name && exponent ? monomialKey(new Map([[name,exponent]])) : ''; const term: Polynomial = new Map([[termKey,divide(remainderLead[1],divisorLead[1])]]); quotient = polyAdd(quotient,term); remainder = polyAdd(remainder,polyNegate(polyMultiply(divisor,term))); } return isZero(remainder) ? quotient : undefined; }
function normalize(numerator: Polynomial, denominator: Polynomial, restrictions: readonly Polynomial[] = []): SymbolicExpression {
  if (isZero(denominator)) throw new RangeError('Symbolic denominator is identically zero.');
  let top = numerator; let bottom = denominator; let conditions = [...restrictions];
  const bottomConstantValue = constantValue(bottom);
  if (bottomConstantValue) return { numerator: bottomConstantValue.numerator === 0n ? empty() : polyScale(top, divide(ONE(), bottomConstantValue)), denominator: constantPolynomial(ONE()), restrictions: mergeRestrictions(conditions) };
  if (isZero(top)) return { numerator: empty(), denominator: constantPolynomial(ONE()), restrictions: mergeRestrictions(conditions) };
  if (polynomialKey(top) === polynomialKey(bottom)) { conditions.push(top); return { numerator: constantPolynomial(ONE()), denominator: constantPolynomial(ONE()), restrictions: mergeRestrictions(conditions) }; }
  conditions = [...mergeRestrictions(conditions, [bottom])];
  const exactQuotient = exactUnivariateQuotient(top,bottom); if (exactQuotient) return { numerator: exactQuotient, denominator: constantPolynomial(ONE()), restrictions: mergeRestrictions(conditions) };
  const shared = commonMonomial(top, bottom);
  if (shared) { top = checked(new Map([...top].map(([key, value]) => [key ? monomialDivide(key, shared) : '', value]))); bottom = checked(new Map([...bottom].map(([key, value]) => [key ? monomialDivide(key, shared) : '', value]))); }
  const bottomFirst = [...bottom].sort(([a], [b]) => degree(b) - degree(a) || a.localeCompare(b))[0]![1]!;
  if (!equals(bottomFirst, ONE())) { const scale = divide(ONE(), bottomFirst); top = polyScale(top, scale); bottom = polyScale(bottom, scale); }
  return { numerator: top, denominator: bottom, restrictions: mergeRestrictions(conditions) };
}
export function symbolicConstant(value: Rational): SymbolicExpression { return normalize(constantPolynomial(value), constantPolynomial(ONE())); }
export function symbolicVariable(name: string): SymbolicExpression { if (!/^[A-Za-z_][A-Za-z_0-9]*$/.test(name)) throw new TypeError('Invalid symbolic variable name.'); return normalize(new Map([[monomialKey(new Map([[name, 1]])), ONE()]]), constantPolynomial(ONE())); }
export function symbolicAdd(a: SymbolicExpression, b: SymbolicExpression): SymbolicExpression { return normalize(polyAdd(polyMultiply(a.numerator, b.denominator), polyMultiply(b.numerator, a.denominator)), polyMultiply(a.denominator, b.denominator), mergeRestrictions(a.restrictions, b.restrictions)); }
export function symbolicNegate(value: SymbolicExpression): SymbolicExpression { return normalize(polyNegate(value.numerator), value.denominator, value.restrictions); }
export function symbolicSubtract(a: SymbolicExpression, b: SymbolicExpression): SymbolicExpression { return symbolicAdd(a, symbolicNegate(b)); }
export function symbolicMultiply(a: SymbolicExpression, b: SymbolicExpression): SymbolicExpression { return normalize(polyMultiply(a.numerator, b.numerator), polyMultiply(a.denominator, b.denominator), mergeRestrictions(a.restrictions, b.restrictions)); }
export function symbolicDivide(a: SymbolicExpression, b: SymbolicExpression): SymbolicExpression { if (isZero(b.numerator)) throw new RangeError('Cannot divide by the zero expression.'); return normalize(polyMultiply(a.numerator, b.denominator), polyMultiply(a.denominator, b.numerator), mergeRestrictions(a.restrictions, b.restrictions, [b.numerator])); }
export function symbolicPower(value: SymbolicExpression, exponent: number): SymbolicExpression { if (!Number.isInteger(exponent) || exponent < 0 || exponent > SYMBOLIC_MAX_POWER) throw new RangeError(`Symbolic powers must be integers from 0 to ${SYMBOLIC_MAX_POWER}.`); return normalize(polyPower(value.numerator, exponent), polyPower(value.denominator, exponent), value.restrictions); }

type Token = { readonly type: 'number' | 'identifier' | 'operator' | 'end'; readonly value: string };
function tokenize(input: string): readonly Token[] {
  if (input.length > SYMBOLIC_MAX_INPUT_LENGTH) throw new RangeError(`Symbolic input is limited to ${SYMBOLIC_MAX_INPUT_LENGTH} characters.`);
  const tokens: Token[] = []; let index = 0;
  while (index < input.length) {
    const rest = input.slice(index); if (/^\s/.test(rest)) { index += 1; continue; }
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i); if (number) { tokens.push({ type: 'number', value: number[0] }); index += number[0].length; continue; }
    const identifier = rest.match(/^[A-Za-z_][A-Za-z_0-9]*/); if (identifier) { tokens.push({ type: 'identifier', value: identifier[0] }); index += identifier[0].length; continue; }
    const char = input[index]!; if ('+-*/^()'.includes(char)) { tokens.push({ type: 'operator', value: char }); index += 1; continue; }
    throw new TypeError(`Unsupported character “${char}” in symbolic expression.`);
  }
  if (tokens.length > SYMBOLIC_MAX_TOKENS) throw new RangeError(`Symbolic input is limited to ${SYMBOLIC_MAX_TOKENS} tokens.`);
  const withImplicit: Token[] = [];
  for (const token of tokens) { const prior = withImplicit.at(-1); if (prior && (prior.type === 'number' || prior.type === 'identifier' || prior.value === ')') && (token.type === 'identifier' || token.value === '(')) withImplicit.push({ type: 'operator', value: '*' }); withImplicit.push(token); }
  withImplicit.push({ type: 'end', value: '' }); return withImplicit;
}
class ExpressionParser {
  private index = 0; private nodeCount = 0;
  private readonly tokens: readonly Token[];
  constructor(tokens: readonly Token[]) { this.tokens = tokens; }
  private current() { return this.tokens[this.index]!; }
  private take(value?: string): Token { const token = this.current(); if (value !== undefined && token.value !== value) throw new TypeError(`Expected “${value}” in symbolic expression.`); this.index += 1; return token; }
  private node(value: SymbolicExpression): SymbolicExpression { this.nodeCount += 1; if (this.nodeCount > SYMBOLIC_MAX_TOKENS) throw new RangeError('Symbolic expression is too complex.'); return value; }
  parse(): SymbolicExpression { const value = this.sum(0); if (this.current().type !== 'end') throw new TypeError(`Unexpected token “${this.current().value}”.`); return value; }
  private sum(depth: number): SymbolicExpression { if (depth > 32) throw new RangeError('Symbolic expression nesting is limited to 32 levels.'); let value = this.product(depth + 1); while (this.current().value === '+' || this.current().value === '-') { const op = this.take().value; const right = this.product(depth + 1); value = this.node(op === '+' ? symbolicAdd(value, right) : symbolicSubtract(value, right)); } return value; }
  private product(depth: number): SymbolicExpression { let value = this.unary(depth + 1); while (this.current().value === '*' || this.current().value === '/') { const op = this.take().value; const right = this.unary(depth + 1); value = this.node(op === '*' ? symbolicMultiply(value, right) : symbolicDivide(value, right)); } return value; }
  private unary(depth: number): SymbolicExpression { if (depth > 32) throw new RangeError('Symbolic expression nesting is limited to 32 levels.'); if (this.current().value === '+') { this.take('+'); return this.unary(depth + 1); } if (this.current().value === '-') { this.take('-'); return this.node(symbolicNegate(this.unary(depth + 1))); } let value = this.primary(depth + 1); if (this.current().value === '^') { this.take('^'); const exponentExpression = this.unary(depth + 1); const exponent = constantValue(exponentExpression.numerator); if (exponentExpression.denominator.size !== 1 || !exponentExpression.denominator.has('') || !exponent || exponent.denominator !== 1n || exponent.numerator < 0n || exponent.numerator > BigInt(SYMBOLIC_MAX_POWER)) throw new TypeError(`Exponent must be a non-negative integer no greater than ${SYMBOLIC_MAX_POWER}.`); value = this.node(symbolicPower(value, Number(exponent.numerator))); } return value; }
  private primary(depth: number): SymbolicExpression { if (depth > 32) throw new RangeError('Symbolic expression nesting is limited to 32 levels.'); const token = this.current(); if (token.type === 'number') { this.take(); return this.node(symbolicConstant(parseRational(token.value))); } if (token.type === 'identifier') { this.take(); return this.node(symbolicVariable(token.value)); } if (token.value === '(') { this.take('('); const value = this.sum(depth + 1); this.take(')'); return value; } throw new TypeError(`Expected a number, variable, or parenthesized expression; found “${token.value || 'end of input'}”.`); }
}
export function parseSymbolicExpression(input: string): SymbolicExpression { return new ExpressionParser(tokenize(input)).parse(); }
function monomialText(key: string): string { return monomialEntries(key).map(([variable, exponent]) => exponent === 1 ? variable : `${variable}^${exponent}`).join('·'); }
function compareMonomials(a: string,b: string): number { const left=monomialEntries(a); const right=monomialEntries(b); for(let index=0;index<Math.min(left.length,right.length);index+=1){const names=left[index]![0].localeCompare(right[index]![0]);if(names)return names;const powers=right[index]![1]-left[index]![1];if(powers)return powers;}return left.length-right.length; }
export function formatPolynomial(value: Polynomial): string {
  if (!value.size) return '0'; const terms = [...value].sort(([a], [b]) => degree(b) - degree(a) || compareMonomials(a,b));
  return terms.map(([key, coefficient], index) => { const negative = coefficient.numerator < 0n; const magnitude = negative ? negate(coefficient) : coefficient; const variables = monomialText(key); const coefficientText = variables && equals(magnitude, ONE()) ? '' : formatRational(magnitude); const term = `${coefficientText}${variables}` || '0'; return index === 0 ? `${negative ? '−' : ''}${term}` : `${negative ? ' − ' : ' + '}${term}`; }).join('');
}
export function formatSymbolic(value: SymbolicExpression): string { const numerator = formatPolynomial(value.numerator); if (formatPolynomial(value.denominator) === '1') return numerator; const denominator = formatPolynomial(value.denominator); return `(${numerator})/(${denominator})`; }
export function symbolicVariables(value: SymbolicExpression): readonly string[] { const names = new Set<string>(); for (const polynomial of [value.numerator, value.denominator, ...value.restrictions]) for (const key of polynomial.keys()) for (const [name] of monomialEntries(key)) names.add(name); return [...names].sort(); }
function evaluatePolynomial(value: Polynomial, assignments: Readonly<Record<string, Rational>>): Rational { let sum = ZERO(); for (const [key, coefficient] of value) { let term = coefficient; for (const [name, exponent] of monomialEntries(key)) { const assignment = assignments[name]; if (!assignment) throw new TypeError(`Assign a rational value to ${name} before substitution.`); let factor = ONE(); for (let i = 0; i < exponent; i += 1) factor = multiply(factor, assignment); term = multiply(term, factor); } sum = add(sum, term); } return sum; }
export function evaluateSymbolic(value: SymbolicExpression, assignments: Readonly<Record<string, Rational>>): Rational { for (const restriction of value.restrictions) if (evaluatePolynomial(restriction, assignments).numerator === 0n) throw new RangeError(`Substitution violates the domain restriction ${formatPolynomial(restriction)} ≠ 0.`); const denominator = evaluatePolynomial(value.denominator, assignments); if (!denominator.numerator) throw new RangeError('Substitution makes a symbolic denominator zero.'); return divide(evaluatePolynomial(value.numerator, assignments), denominator); }
export function symbolicRestrictions(value: SymbolicExpression): readonly string[] { return value.restrictions.map((item) => `${formatPolynomial(item)} ≠ 0`); }
