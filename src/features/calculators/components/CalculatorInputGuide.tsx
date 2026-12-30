import { Link } from 'react-router-dom';
import { useMathAssistancePreference } from '../../../shared/mathInput/mathAssistanceContext';

const methodHelp: Readonly<Record<string, { requirement: string; result: string; lesson: string }>> = {
  'determinant.cofactor-expansion': { requirement: 'A must be square. Expansion grows costly for larger matrices.', result: 'A signed determinant.', lesson: 'cofactor-expansion' },
  'determinant.row-reduction': { requirement: 'A must be square. Row swaps change the determinant sign.', result: 'A signed determinant.', lesson: 'determinant-properties' },
  'determinant.lu': { requirement: 'A must be square; pivoting handles usable row swaps.', result: 'A signed determinant from the LU factors.', lesson: 'determinant-properties' },
  'inverse.gauss-jordan': { requirement: 'A must be square and nonsingular.', result: 'An inverse verified by multiplication.', lesson: 'gauss-jordan-inverse' },
  'inverse.adjugate': { requirement: 'A must be square and have a nonzero determinant.', result: 'An inverse from the adjugate formula.', lesson: 'adjugate-inverse' },
  'inverse.lu': { requirement: 'A must be square and nonsingular.', result: 'An inverse from pivoted LU solves.', lesson: 'invertible-matrices' },
  'row-reduction.ref': { requirement: 'Any nonempty rectangular matrix is allowed.', result: 'Row echelon form and pivot columns.', lesson: 'ref' },
  'row-reduction.rref': { requirement: 'Any nonempty rectangular matrix is allowed.', result: 'Reduced row echelon form and pivot columns.', lesson: 'rref' },
  'row-reduction.gaussian': { requirement: 'Any nonempty rectangular matrix is allowed.', result: 'Forward elimination and pivot information.', lesson: 'gaussian-elimination' },
  'row-reduction.gauss-jordan': { requirement: 'Any nonempty rectangular matrix is allowed.', result: 'Fully reduced rows and pivot information.', lesson: 'gauss-jordan-elimination' },
};

const operationHelp: Readonly<Record<string, { requirement: string; lesson: string }>> = {
  addition: { requirement: 'A and B need the same number of rows and columns.', lesson: 'matrix-addition-and-subtraction' },
  subtraction: { requirement: 'A and B need the same number of rows and columns.', lesson: 'matrix-addition-and-subtraction' },
  multiplication: { requirement: 'The number of columns in A must equal the number of rows in B.', lesson: 'matrix-multiplication' },
  determinant: { requirement: 'A must be square.', lesson: 'what-is-a-determinant' },
  inverse: { requirement: 'A must be square and nonsingular.', lesson: 'invertible-matrices' },
  transpose: { requirement: 'Any nonempty rectangular matrix is allowed.', lesson: 'transpose' },
  properties: { requirement: 'Any nonempty matrix is allowed; some properties require a square matrix.', lesson: 'matrix-types' },
  rank: { requirement: 'Any nonempty rectangular matrix is allowed.', lesson: 'matrix-rank' },
  'row-reduction': { requirement: 'Any nonempty rectangular matrix is allowed.', lesson: 'elementary-row-operations' },
};

export function CalculatorInputGuide({ tool, method, rowsA, columnsA, rowsB, columnsB }: { readonly tool: string; readonly method: string; readonly rowsA: number; readonly columnsA: number; readonly rowsB: number; readonly columnsB: number }) {
  const { mode } = useMathAssistancePreference();
  const help = methodHelp[method];
  const operation = operationHelp[tool];
  if (!operation) return null;
  const binary = ['addition', 'subtraction', 'multiplication'].includes(tool);
  const shapes = binary ? `A is ${rowsA}×${columnsA}; B is ${rowsB}×${columnsB}.` : `A is ${rowsA}×${columnsA}.`;
  const compatible = tool === 'addition' || tool === 'subtraction' ? rowsA === rowsB && columnsA === columnsB : tool === 'multiplication' ? columnsA === rowsB : tool === 'determinant' || tool === 'inverse' ? rowsA === columnsA : true;
  return <div className="calculator-input-guide">
    {!compatible && <p className="calculator-error" role="status">{shapes} {operation.requirement} Resize or edit the matrices before calculating.</p>}
    {mode === 'beginner' && compatible && <p>{shapes} {operation.requirement}</p>}
    <details><summary>Method requirements and lesson</summary><p>{help?.requirement ?? operation.requirement} {help?.result ?? 'The result uses decimal floating-point arithmetic.'}</p><Link to={`/learn/${help?.lesson ?? operation.lesson}`}>Read the related lesson</Link></details>
  </div>;
}
