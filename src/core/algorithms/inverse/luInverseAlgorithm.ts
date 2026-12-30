import type { Matrix } from '../../matrix/types/Matrix';
import type { MatrixAlgorithm } from '../interfaces/MatrixAlgorithm';
import { luDeterminantAlgorithm } from '../determinant/luDeterminantAlgorithm';
import { addStep, addVerificationStep, assertInverseInput, copy, isFiniteMatrix, makeInverseResult, singularResult, validateInverseInput } from './shared';
import { verifyInverse } from './verifyInverse';
import type { InverseInput, InverseResult } from './types';

function vectorColumn(vector: readonly number[]): Matrix { return vector.map((value) => [value]); }

export const luInverseAlgorithm: MatrixAlgorithm<InverseInput, InverseResult> = {
  descriptor: { id: 'inverse.lu', name: 'LU inverse', description: 'Factor P·A = L·U, then solve A·x = eⱼ using forward and backward substitution.', operation: 'inverse' },
  validate: validateInverseInput,
  execute: (input) => {
    const tolerance = assertInverseInput(input);
    const factorResult = luDeterminantAlgorithm.execute({ matrix: input.matrix, tolerance }).value;
    const steps: Parameters<typeof addStep>[0] = [];
    for (const step of factorResult.solution.steps) steps.push({ ...step, number: steps.length + 1, explanation: `LU factorization: ${step.explanation}` });
    const factors = factorResult.factors!;
    const size = input.matrix.length;
    const smallPivots = factors.upper.map((row, index) => Math.abs(row[index]!)).filter((value) => value <= tolerance);
    if (smallPivots.length > 0) {
      const warnings = [`LU has ${smallPivots.length} pivot(s) at or below tolerance ${tolerance}; the matrix is singular or numerically near-singular.`];
      const result = singularResult('lu-decomposition', input, steps, [factors.lower, factors.upper, factors.permutation], warnings, 'The LU factors contain no stable diagonal pivot for every solve, so an inverse cannot be formed.');
      return { value: result, solution: result.solution };
    }

    const inverse = Array.from({ length: size }, () => Array.from({ length: size }, () => 0));
    const intermediates: Matrix[] = [copy(factors.permutation), copy(factors.lower), copy(factors.upper)];
    for (let identityColumn = 0; identityColumn < size; identityColumn += 1) {
      const rightHandSide = factors.permutation.map((row) => row[identityColumn]!);
      const y = Array.from({ length: size }, () => 0);
      for (let row = 0; row < size; row += 1) {
        const before = vectorColumn(y);
        const knownTerms = factors.lower[row]!.slice(0, row).reduce((sum, coefficient, column) => sum + coefficient * y[column]!, 0);
        y[row] = rightHandSide[row]! - knownTerms;
        const after = vectorColumn(y);
        intermediates.push(after);
        addStep(steps, 'inverse-substitution', `Forward substitution for column ${identityColumn + 1}, row ${row + 1}.`, `Solve L·y = P·e${identityColumn + 1}: y${row + 1} = ${rightHandSide[row]} - ${knownTerms} = ${y[row]}.`, before, after, `y${row + 1} = (P·e${identityColumn + 1})${row + 1} - Σₖ₌₁..${row} L${row + 1},ₖ yₖ`, { identityColumn: identityColumn + 1, row: row + 1, value: y[row]!, knownTerms, rhs: rightHandSide[row]! });
      }

      const x = Array.from({ length: size }, () => 0);
      for (let row = size - 1; row >= 0; row -= 1) {
        const before = vectorColumn(x);
        const knownTerms = factors.upper[row]!.slice(row + 1).reduce((sum, coefficient, offset) => sum + coefficient * x[row + 1 + offset]!, 0);
        x[row] = (y[row]! - knownTerms) / factors.upper[row]![row]!;
        const after = vectorColumn(x);
        intermediates.push(after);
        addStep(steps, 'inverse-substitution', `Backward substitution for column ${identityColumn + 1}, row ${row + 1}.`, `Solve U·x = y: x${row + 1} = (${y[row]} - ${knownTerms}) / ${factors.upper[row]![row]} = ${x[row]}.`, before, after, `x${row + 1} = (y${row + 1} - Σₖ₌${row + 2}..${size} U${row + 1},ₖxₖ) / U${row + 1},${row + 1}`, { identityColumn: identityColumn + 1, row: row + 1, value: x[row]!, knownTerms, diagonal: factors.upper[row]![row]! });
      }
      for (let row = 0; row < size; row += 1) inverse[row]![identityColumn] = x[row]!;
    }

    const inverseMatrix = copy(inverse);
    if (!isFiniteMatrix(inverseMatrix)) {
      const warnings = ['Forward or backward substitution overflowed the finite number range; no inverse is returned.'];
      const result = singularResult('lu-decomposition', input, steps, intermediates, warnings, 'The inverse entries exceeded the finite JavaScript number range. Rescale the matrix before retrying.');
      return { value: result, solution: result.solution };
    }
    intermediates.push(inverseMatrix);
    addStep(steps, 'inverse-extraction', 'Assemble inverse columns', 'Each solved vector x is the corresponding column of A⁻¹ because A·x = eⱼ.', input.matrix, inverseMatrix, 'A⁻¹ = [x₁ x₂ … xₙ]', { size });
    const verification = verifyInverse(input.matrix, inverseMatrix, tolerance);
    const warnings: string[] = [];
    if (!verification.leftMatchesIdentity || !verification.rightMatchesIdentity) warnings.push('The computed inverse did not satisfy both identity checks within the configured tolerance.');
    addVerificationStep(steps, inverseMatrix, verification, tolerance);
    const result = makeInverseResult('lu-decomposition', input.matrix, inverseMatrix, steps, intermediates, warnings, 'For each identity column eⱼ, forward substitution solves L·y = P·eⱼ and backward substitution solves U·x = y. The solution vectors form A⁻¹.', verification);
    return { value: result, solution: result.solution };
  },
};
