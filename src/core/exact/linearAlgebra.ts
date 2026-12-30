import { add, divide, equals, formatRational, multiply, negate, rational, subtract, type Rational } from './rational';

export type ExactMatrix = readonly (readonly Rational[])[];
export interface ExactRowStep { readonly notation: string; readonly explanation: string; readonly matrix: ExactMatrix; }
export type EquationMethod = 'gaussian' | 'gauss-jordan' | 'cramer' | 'inverse' | 'lu';
export interface ExactSystemResult {
  readonly classification: 'unique' | 'infinite' | 'none';
  readonly rank: number;
  readonly pivotColumns: readonly number[];
  readonly freeColumns: readonly number[];
  readonly particular?: readonly Rational[];
  readonly basis: readonly (readonly Rational[])[];
  readonly method: EquationMethod;
  readonly methodAvailable: boolean;
  readonly methodMessage: string;
  readonly verification: 'passed' | 'failed' | 'not-applicable';
  readonly contradiction?: { readonly row: number; readonly value: Rational };
  readonly steps: readonly ExactRowStep[];
}
const zero = () => rational(0n); const one = () => rational(1n);
function dimensions(matrix: ExactMatrix): { rows: number; columns: number } {
  if (!matrix.length || !matrix[0]?.length || matrix.some((row) => row.length !== matrix[0]!.length)) throw new TypeError('Enter a non-empty rectangular matrix.');
  if (matrix.length > 12 || matrix[0]!.length > 24 || matrix.length * matrix[0]!.length > 288) throw new RangeError('Exact matrix operations are limited to 12 rows and 24 columns to protect browser responsiveness.');
  return { rows: matrix.length, columns: matrix[0]!.length };
}
export function exactAdd(a: ExactMatrix, b: ExactMatrix): ExactMatrix { const da = dimensions(a); const db = dimensions(b); if (da.rows !== db.rows || da.columns !== db.columns) throw new TypeError('Matrix addition requires equal dimensions.'); return a.map((row, i) => row.map((value, j) => add(value, b[i]![j]!))); }
export function exactSubtract(a: ExactMatrix, b: ExactMatrix): ExactMatrix { const da = dimensions(a); const db = dimensions(b); if (da.rows !== db.rows || da.columns !== db.columns) throw new TypeError('Matrix subtraction requires equal dimensions.'); return a.map((row, i) => row.map((value, j) => subtract(value, b[i]![j]!))); }
export function exactMultiply(a: ExactMatrix, b: ExactMatrix): ExactMatrix { const da = dimensions(a); const db = dimensions(b); if (da.columns !== db.rows) throw new TypeError('The number of columns in A must equal the number of rows in B.'); return Array.from({ length: da.rows }, (_, i) => Array.from({ length: db.columns }, (_, j) => a[i]!.reduce((sum, value, k) => add(sum, multiply(value, b[k]![j]!)), zero()))); }
export function exactScale(matrix: ExactMatrix, scalar: Rational): ExactMatrix { dimensions(matrix); return matrix.map((row) => row.map((value) => multiply(value, scalar))); }
export function exactTranspose(matrix: ExactMatrix): ExactMatrix { const size = dimensions(matrix); return Array.from({ length: size.columns }, (_, j) => Array.from({ length: size.rows }, (_, i) => matrix[i]![j]!)); }
export function exactDot(a: readonly Rational[], b: readonly Rational[]): Rational { if (a.length !== b.length || !a.length) throw new TypeError('Dot product requires non-empty vectors of equal length.'); return a.reduce((sum, value, index) => add(sum, multiply(value, b[index]!)), zero()); }
export function exactCross(a: readonly Rational[], b: readonly Rational[]): readonly Rational[] { if (a.length !== 3 || b.length !== 3) throw new TypeError('Cross product requires two three-dimensional vectors.'); return [subtract(multiply(a[1]!, b[2]!), multiply(a[2]!, b[1]!)), subtract(multiply(a[2]!, b[0]!), multiply(a[0]!, b[2]!)), subtract(multiply(a[0]!, b[1]!), multiply(a[1]!, b[0]!))]; }
export function exactProjection(a: readonly Rational[], onto: readonly Rational[]): readonly Rational[] { const denominator = exactDot(onto, onto); if (denominator.numerator === 0n) throw new RangeError('Cannot project onto the zero vector.'); const factor = divide(exactDot(a, onto), denominator); return onto.map((value) => multiply(factor, value)); }
export function exactVectorScale(vector: readonly Rational[], scalar: Rational): readonly Rational[] { if (!vector.length) throw new TypeError('Vector must contain at least one component.'); return vector.map((value) => multiply(value, scalar)); }
export function exactVectorAdd(a: readonly Rational[], b: readonly Rational[]): readonly Rational[] { if (!a.length || a.length !== b.length) throw new TypeError('Vector addition requires non-empty vectors of equal length.'); return a.map((value, index) => add(value, b[index]!)); }
export function exactVectorSubtract(a: readonly Rational[], b: readonly Rational[]): readonly Rational[] { if (!a.length || a.length !== b.length) throw new TypeError('Vector subtraction requires non-empty vectors of equal length.'); return a.map((value, index) => subtract(value, b[index]!)); }
export function exactRref(input: ExactMatrix, coefficientColumns = input[0]?.length ?? 0, reducedForm = true): { matrix: ExactMatrix; rank: number; pivots: number[]; steps: ExactRowStep[] } {
  const { rows, columns } = dimensions(input); if (coefficientColumns < 1 || coefficientColumns > columns) throw new RangeError('Invalid number of coefficient columns.');
  const matrix = input.map((row) => [...row]); const pivots: number[] = []; const steps: ExactRowStep[] = [];
  const record = (notation: string, explanation: string) => { if (steps.length >= 250) throw new RangeError('Exact row-reduction history exceeded 250 steps.'); steps.push({ notation, explanation, matrix: matrix.map((row) => [...row]) }); };
  let pivotRow = 0;
  for (let column = 0; column < coefficientColumns && pivotRow < rows; column += 1) {
    let selected = pivotRow; while (selected < rows && matrix[selected]![column]!.numerator === 0n) selected += 1;
    if (selected === rows) continue;
    if (selected !== pivotRow) { [matrix[selected], matrix[pivotRow]] = [matrix[pivotRow]!, matrix[selected]!]; record(`R${pivotRow + 1} ↔ R${selected + 1}`, 'Swap rows to bring a nonzero exact pivot into position.'); }
    const pivot = matrix[pivotRow]![column]!;
    if (reducedForm && !equals(pivot, one())) { const scale = divide(one(), pivot); for (let j = 0; j < columns; j += 1) matrix[pivotRow]![j] = multiply(matrix[pivotRow]![j]!, scale); record(`R${pivotRow + 1} ← (${formatRational(scale)})R${pivotRow + 1}`, 'Scale the pivot row so the pivot is one.'); }
    for (let row = reducedForm ? 0 : pivotRow + 1; row < rows; row += 1) {
      if (row === pivotRow) continue;
      const factor = matrix[row]![column]!; if (factor.numerator === 0n) continue;
      const multiplier = reducedForm ? factor : divide(factor, pivot);
      for (let j = 0; j < columns; j += 1) matrix[row]![j] = subtract(matrix[row]![j]!, multiply(multiplier, matrix[pivotRow]![j]!));
      record(`R${row + 1} ← R${row + 1} − (${formatRational(multiplier)})R${pivotRow + 1}`, 'Eliminate this pivot-column entry exactly.');
    }
    pivots.push(column); pivotRow += 1;
  }
  return { matrix, rank: pivots.length, pivots, steps };
}
export function exactRef(input: ExactMatrix) { return exactRref(input, input[0]?.length ?? 0, false); }
export function exactRank(input: ExactMatrix): number { return exactRref(input).rank; }
export function exactNullSpace(input: ExactMatrix): readonly (readonly Rational[])[] { const reduced = exactRref(input); return Array.from({ length: reduced.matrix[0]!.length }, (_, free) => free).filter((column) => !reduced.pivots.includes(column)).map((free) => { const vector = Array.from({ length: reduced.matrix[0]!.length }, zero); vector[free] = one(); reduced.pivots.forEach((pivot, row) => { vector[pivot] = negate(reduced.matrix[row]![free]!); }); return vector; }); }
export function exactRowSpaceBasis(input: ExactMatrix): ExactMatrix { const reduced = exactRref(input); return reduced.matrix.filter((row) => row.some((value) => value.numerator !== 0n)); }
export function exactColumnSpaceBasis(input: ExactMatrix): ExactMatrix { const { rows } = dimensions(input); const pivots = exactRref(input).pivots; return Array.from({ length: rows }, (_, row) => pivots.map((column) => input[row]![column]!)); }
export function exactDeterminant(input: ExactMatrix): Rational {
  const size = dimensions(input); if (size.rows !== size.columns) throw new TypeError('A determinant requires a square matrix.'); const matrix = input.map((row) => [...row]); let sign = 1; let result = one();
  for (let column = 0; column < size.columns; column += 1) { let pivotRow = column; while (pivotRow < size.rows && matrix[pivotRow]![column]!.numerator === 0n) pivotRow += 1; if (pivotRow === size.rows) return zero(); if (pivotRow !== column) { [matrix[column], matrix[pivotRow]] = [matrix[pivotRow]!, matrix[column]!]; sign *= -1; } const pivot = matrix[column]![column]!; result = multiply(result, pivot); for (let row = column + 1; row < size.rows; row += 1) { const factor = divide(matrix[row]![column]!, pivot); for (let j = column + 1; j < size.columns; j += 1) matrix[row]![j] = subtract(matrix[row]![j]!, multiply(factor, matrix[column]![j]!)); } }
  return sign < 0 ? negate(result) : result;
}
export function exactInverse(input: ExactMatrix): ExactMatrix { const size = dimensions(input); if (size.rows !== size.columns) throw new TypeError('An inverse requires a square matrix.'); const augmented = input.map((row, i) => [...row, ...Array.from({ length: size.rows }, (_, j) => rational(BigInt(i === j ? 1 : 0)))]); const reduced = exactRref(augmented, size.columns).matrix; if (reduced.some((row, i) => !equals(row[i]!, one()))) throw new RangeError('Matrix is singular and has no inverse.'); return reduced.map((row) => row.slice(size.columns)); }

function exactLuSolve(a: ExactMatrix, b: readonly Rational[]): readonly Rational[] {
  const size = dimensions(a); if (size.rows !== size.columns || b.length !== size.rows) throw new TypeError('LU solving requires a square coefficient matrix and matching constants.');
  const u = a.map((row) => [...row]); const l = Array.from({ length: size.rows }, (_, i) => Array.from({ length: size.rows }, (_, j) => rational(BigInt(i === j ? 1 : 0)))); const permutation = Array.from({ length: size.rows }, (_, i) => i);
  for (let col = 0; col < size.rows; col += 1) { let selected = col; while (selected < size.rows && u[selected]![col]!.numerator === 0n) selected += 1; if (selected === size.rows) throw new RangeError('LU factorization found a zero pivot; this system is singular.'); if (selected !== col) { [u[col], u[selected]] = [u[selected]!, u[col]!]; [permutation[col], permutation[selected]] = [permutation[selected]!, permutation[col]!]; for (let j = 0; j < col; j += 1) [l[col]![j], l[selected]![j]] = [l[selected]![j]!, l[col]![j]!]; }
    for (let row = col + 1; row < size.rows; row += 1) { const factor = divide(u[row]![col]!, u[col]![col]!); l[row]![col] = factor; for (let j = col; j < size.rows; j += 1) u[row]![j] = subtract(u[row]![j]!, multiply(factor, u[col]![j]!)); }
  }
  const y: Rational[] = []; for (let i = 0; i < size.rows; i += 1) { let value = b[permutation[i]!]!; for (let j = 0; j < i; j += 1) value = subtract(value, multiply(l[i]![j]!, y[j]!)); y.push(value); }
  const x: Rational[] = Array.from({ length: size.rows }, zero); for (let i = size.rows - 1; i >= 0; i -= 1) { let value = y[i]!; for (let j = i + 1; j < size.rows; j += 1) value = subtract(value, multiply(u[i]![j]!, x[j]!)); x[i] = divide(value, u[i]![i]!); } return x;
}

export function solveExactSystem(a: ExactMatrix, b: readonly Rational[], method: EquationMethod = 'gauss-jordan'): ExactSystemResult {
  const size = dimensions(a); if (size.rows !== b.length) throw new TypeError('The constants vector must have one value per equation.');
  const augmented = a.map((row, i) => [...row, b[i]!]); const reduced = exactRref(augmented, size.columns); const gaussian = method === 'gaussian' ? exactRref(augmented, size.columns, false) : reduced; const steps = method === 'gaussian' || method === 'gauss-jordan' ? gaussian.steps : []; const inconsistent = reduced.matrix.some((row) => row.slice(0, size.columns).every((value) => value.numerator === 0n) && row[size.columns]!.numerator !== 0n);
  const freeColumns = Array.from({ length: size.columns }, (_, index) => index).filter((column) => !reduced.pivots.includes(column)); const classification = inconsistent ? 'none' : reduced.pivots.length === size.columns ? 'unique' : 'infinite';
  if (classification === 'none') { const contradictionRow = reduced.matrix.findIndex((row) => row.slice(0, size.columns).every((value) => value.numerator === 0n) && row[size.columns]!.numerator !== 0n); return { classification, rank: reduced.rank, pivotColumns: reduced.pivots, freeColumns, basis: [], method, methodAvailable: method === 'gaussian' || method === 'gauss-jordan', methodMessage: 'The reduced augmented matrix contains a zero coefficient row with a nonzero constant, so the system is inconsistent.', verification: 'not-applicable', contradiction: { row: contradictionRow + 1, value: reduced.matrix[contradictionRow]![size.columns]! }, steps: method === 'gaussian' ? gaussian.steps : reduced.steps }; }
  const particular = Array.from({ length: size.columns }, zero); reduced.pivots.forEach((column, row) => { particular[column] = reduced.matrix[row]![size.columns]!; });
  const basis = freeColumns.map((free) => { const vector = Array.from({ length: size.columns }, zero); vector[free] = one(); reduced.pivots.forEach((pivot, row) => { vector[pivot] = negate(reduced.matrix[row]![free]!); }); return vector; });
  const uniqueSquare = classification === 'unique' && size.rows === size.columns;
  if (['cramer', 'inverse', 'lu'].includes(method) && !uniqueSquare) return { classification, rank: reduced.rank, pivotColumns: reduced.pivots, freeColumns, particular, basis, method, methodAvailable: false, methodMessage: `${method === 'cramer' ? "Cramer's Rule" : method === 'inverse' ? 'The inverse method' : 'LU solving'} requires a square coefficient matrix with a unique solution.`, verification: 'not-applicable', steps: reduced.steps };
  let methodSolution: readonly Rational[] = particular;
  if (method === 'cramer') { const detA = exactDeterminant(a); if (!detA.numerator) return { classification, rank: reduced.rank, pivotColumns: reduced.pivots, freeColumns, particular, basis, method, methodAvailable: false, methodMessage: "Cramer's Rule requires det(A) ≠ 0.", verification: 'not-applicable', steps: [] }; methodSolution = a[0]!.map((_, column) => divide(exactDeterminant(a.map((row, i) => row.map((value, j) => j === column ? b[i]! : value))), detA)); }
  if (method === 'inverse') methodSolution = exactMultiply(exactInverse(a), b.map((value) => [value])).map((row) => row[0]!);
  if (method === 'lu') methodSolution = exactLuSolve(a, b);
  if (method === 'gaussian' && classification === 'unique') { const solution = Array.from({ length: size.columns }, zero); for (let row = size.rows - 1; row >= 0; row -= 1) { let value = gaussian.matrix[row]![size.columns]!; for (let column = row + 1; column < size.columns; column += 1) value = subtract(value, multiply(gaussian.matrix[row]![column]!, solution[column]!)); solution[row] = divide(value, gaussian.matrix[row]![row]!); } methodSolution = solution; }
  const verified = a.every((row, i) => equals(row.reduce((sum, value, j) => add(sum, multiply(value, methodSolution[j]!)), zero()), b[i]!)) && basis.every((vector) => a.every((row) => row.reduce((sum, value, j) => add(sum, multiply(value, vector[j]!)), zero()).numerator === 0n));
  const methodMessage = classification === 'infinite' ? 'Free variables are set to zero for the particular solution; add any linear combination of the displayed null-space basis vectors.' : method === 'cramer' ? 'Each variable was computed as det(Aᵢ)/det(A), then checked by exact substitution.' : method === 'inverse' ? 'The solution was computed from x = A⁻¹b and checked by exact substitution.' : method === 'lu' ? 'Pivoted exact PA = LU triangular solves were checked by exact substitution.' : method === 'gaussian' ? 'Forward elimination and exact back substitution passed Ax = b.' : 'Gauss–Jordan reduction passed the exact Ax = b check.';
  return { classification, rank: reduced.rank, pivotColumns: reduced.pivots, freeColumns, particular: methodSolution, basis, method, methodAvailable: true, methodMessage, verification: verified ? 'passed' : 'failed', steps };
}
