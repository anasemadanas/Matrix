export interface Rational { readonly numerator: bigint; readonly denominator: bigint; readonly exact: true; toJSON(): string; }
export const MAX_RATIONAL_BITS = 4096;

function bitLength(value: bigint): number { const magnitude = value < 0n ? -value : value; return magnitude === 0n ? 0 : magnitude.toString(2).length; }
function guard(numerator: bigint, denominator: bigint): void {
  if (bitLength(numerator) > MAX_RATIONAL_BITS || bitLength(denominator) > MAX_RATIONAL_BITS) throw new RangeError(`Exact arithmetic exceeded the ${MAX_RATIONAL_BITS}-bit rational limit.`);
}
export function gcd(left: bigint, right: bigint): bigint { let a = left < 0n ? -left : left; let b = right < 0n ? -right : right; while (b !== 0n) [a, b] = [b, a % b]; return a; }
export function lcm(left: bigint, right: bigint): bigint { if (left === 0n || right === 0n) return 0n; const value = (left / gcd(left, right)) * right; return value < 0n ? -value : value; }
export function rational(numerator: bigint, denominator = 1n): Rational {
  if (denominator === 0n) throw new RangeError('A rational denominator cannot be zero.');
  if (denominator < 0n) { numerator = -numerator; denominator = -denominator; }
  guard(numerator, denominator);
  const divisor = gcd(numerator, denominator) || 1n;
  numerator /= divisor; denominator /= divisor; guard(numerator, denominator);
  return Object.freeze({ numerator, denominator, exact: true as const, toJSON: () => `${numerator}/${denominator}` });
}
const integerPattern = /^[+-]?\d+$/;
const decimalPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
export function parseRational(input: string): Rational {
  const text = input.trim();
  if (!text) throw new TypeError('Enter a number or fraction.');
  if (text.length > 2500) throw new RangeError('Exact input is too long; each integer part is limited to 1232 decimal digits.');
  if (integerPattern.test(text) && text.replace(/^[+-]/, '').length > 1232) throw new RangeError('Exact input is too long; each integer part is limited to 1232 decimal digits.');
  if (text.includes('/')) {
    const pieces = text.split('/');
    if (pieces.length !== 2 || !integerPattern.test(pieces[0]!.trim()) || !integerPattern.test(pieces[1]!.trim())) throw new TypeError('Fractions must use integer numerator and denominator, such as -7/9.');
    if (pieces.some((piece) => piece.trim().replace(/^[+-]/, '').length > 1232)) throw new RangeError('Exact input is too long; each integer part is limited to 1232 decimal digits.');
    const denominator = BigInt(pieces[1]!.trim());
    if (denominator === 0n) throw new RangeError('A fraction denominator cannot be zero.');
    return rational(BigInt(pieces[0]!.trim()), denominator);
  }
  if (integerPattern.test(text)) return rational(BigInt(text));
  if (!decimalPattern.test(text)) throw new TypeError('Enter an integer, fraction, finite decimal, or scientific notation value.');
  const [mantissa = '', exponentText] = text.toLowerCase().split('e');
  const exponent = exponentText === undefined ? 0 : Number(exponentText);
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 1000) throw new RangeError('Decimal exponent must be between -1000 and 1000.');
  const negative = mantissa.startsWith('-'); const unsigned = mantissa.replace(/^[+-]/, ''); const [whole = '', fraction = ''] = unsigned.split('.');
  if (whole.length + fraction.length > 1232) throw new RangeError('Exact input is too long; each integer part is limited to 1232 decimal digits.');
  let numerator = BigInt((whole || '0') + fraction); let scale = fraction.length - exponent;
  if (negative) numerator = -numerator;
  if (scale < 0) { numerator *= 10n ** BigInt(-scale); scale = 0; }
  return rational(numerator, 10n ** BigInt(scale));
}
export const add = (a: Rational, b: Rational) => rational(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator);
export const subtract = (a: Rational, b: Rational) => rational(a.numerator * b.denominator - b.numerator * a.denominator, a.denominator * b.denominator);
export const multiply = (a: Rational, b: Rational) => rational(a.numerator * b.numerator, a.denominator * b.denominator);
export function divide(a: Rational, b: Rational): Rational { if (b.numerator === 0n) throw new RangeError('Cannot divide by zero.'); return rational(a.numerator * b.denominator, a.denominator * b.numerator); }
export const negate = (value: Rational) => rational(-value.numerator, value.denominator);
export const abs = (value: Rational) => rational(value.numerator < 0n ? -value.numerator : value.numerator, value.denominator);
export const compare = (a: Rational, b: Rational) => { const delta = a.numerator * b.denominator - b.numerator * a.denominator; return delta < 0n ? -1 : delta > 0n ? 1 : 0; };
export const equals = (a: Rational, b: Rational) => a.numerator === b.numerator && a.denominator === b.denominator;
export function reciprocal(value: Rational): Rational { if (value.numerator === 0n) throw new RangeError('Zero has no reciprocal.'); return rational(value.denominator, value.numerator); }
export function power(value: Rational, exponent: number): Rational { if (!Number.isSafeInteger(exponent)) throw new RangeError('Exponent must be a safe integer.'); if (exponent < 0) return power(reciprocal(value), -exponent); let result = rational(1n); let base = value; let remaining = exponent; while (remaining > 0) { if (remaining % 2 === 1) result = multiply(result, base); remaining = Math.floor(remaining / 2); if (remaining > 0) base = multiply(base, base); } return result; }
export function toNumber(value: Rational): number { return Number(value.numerator) / Number(value.denominator); }
export function formatRational(value: Rational): string { return value.denominator === 1n ? String(value.numerator) : `${value.numerator}/${value.denominator}`; }
export function formatDecimal(value: Rational, precision = 6): string { if (!Number.isInteger(precision) || precision < 0 || precision > 100) throw new RangeError('Decimal precision must be an integer from 0 to 100.'); const scale = 10n ** BigInt(precision); const negative = value.numerator < 0n; const numerator = negative ? -value.numerator : value.numerator; const scaled = numerator * scale; let quotient = scaled / value.denominator; if ((scaled % value.denominator) * 2n >= value.denominator) quotient += 1n; const digits = quotient.toString().padStart(precision + 1, '0'); const result = precision ? `${digits.slice(0, -precision)}.${digits.slice(-precision)}` : digits; return `${negative && quotient !== 0n ? '-' : ''}${result}`; }
