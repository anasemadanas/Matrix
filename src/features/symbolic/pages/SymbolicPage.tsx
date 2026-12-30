import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseSymbolicExpression, formatSymbolic, symbolicRestrictions } from '../../../core/symbolic/expressions';
import { parseSymbolicMatrix, symbolicAddMatrices, symbolicSubtractMatrices, symbolicMultiplyMatrices, symbolicTranspose, symbolicTrace, symbolicDeterminant, symbolicAdjugate, symbolicInverse, symbolicCharacteristicPolynomial, symbolicRref, type SymbolicMatrix } from '../../../core/symbolic/matrix';
import { ExportControl } from '../../../shared/components/export/ExportControl';
import { RecordCalculation } from '../../../shared/components/workspace/RecordCalculation';
import { MathInputAssistance } from '../../../shared/mathInput/MathInputAssistance';
import { normalizePastedMathInput } from '../../../shared/mathInput/normalizeMathInput';
import { SymbolicExpressionInput } from '../../../shared/mathInput/SymbolicExpressionInput';
import { replaceSelection } from '../../../shared/mathInput/replaceSelection';

type Operation = 'simplify' | 'add' | 'subtract' | 'multiply' | 'transpose' | 'trace' | 'determinant' | 'adjugate' | 'inverse' | 'characteristic' | 'rref';
const operations: readonly [Operation, string][] = [['simplify','Simplify expression'],['add','A + B'],['subtract','A − B'],['multiply','AB'],['transpose','Transpose A'],['trace','Trace A'],['determinant','det(A)'],['adjugate','adj(A)'],['inverse','A⁻¹'],['characteristic','Characteristic polynomial'],['rref','Symbolic RREF (generic case)']];
function matrixText(matrix: SymbolicMatrix): string { return matrix.map((row) => row.map(formatSymbolic).join('  ')).join('\n'); }

export function SymbolicPage() {
  const [operation, setOperation] = useState<Operation>('simplify'); const [expression, setExpression] = useState('(x^2-1)/(x-1)'); const [textA, setTextA] = useState('x  1\n1  x'); const [textB, setTextB] = useState('1  0\n0  1'); const [result, setResult] = useState(''); const [notes, setNotes] = useState<readonly string[]>([]); const [error, setError] = useState('');
  const activeInput = useRef<HTMLTextAreaElement | null>(null);
  const activeTarget = useRef<'expression' | 'a' | 'b'>('expression');
  const needsB = operation === 'add' || operation === 'subtract' || operation === 'multiply'; const matrixOp = operation !== 'simplify';
  const run = () => { try { setError(''); setNotes([]); if (!matrixOp) { const value = parseSymbolicExpression(expression); setResult(formatSymbolic(value)); setNotes(symbolicRestrictions(value)); return; }
    const a = parseSymbolicMatrix(textA); let output: string;
    if (operation === 'add' || operation === 'subtract' || operation === 'multiply') { const b = parseSymbolicMatrix(textB); output = matrixText(operation === 'add' ? symbolicAddMatrices(a,b) : operation === 'subtract' ? symbolicSubtractMatrices(a,b) : symbolicMultiplyMatrices(a,b)); }
    else if (operation === 'transpose') output = matrixText(symbolicTranspose(a));
    else if (operation === 'trace') output = formatSymbolic(symbolicTrace(a));
    else if (operation === 'determinant') { const value = symbolicDeterminant(a); output = formatSymbolic(value.value); setNotes(value.steps.map((step) => `${step.label}: ${formatSymbolic(step.expression)}`)); }
    else if (operation === 'adjugate') output = matrixText(symbolicAdjugate(a));
    else if (operation === 'inverse') { const value = symbolicInverse(a); output = matrixText(value.inverse); setNotes(value.restrictions); }
    else if (operation === 'characteristic') { const value = symbolicCharacteristicPolynomial(a); output = `${value.convention}: ${formatSymbolic(value.polynomial)}`; setNotes(value.steps.map((step) => `${step.label}: ${formatSymbolic(step.expression)}`)); }
    else { const value = symbolicRref(a); output = matrixText(value.matrix); setNotes([...value.assumptions.map((item) => `Assumption: ${item}`), 'Generic pivot path only; exceptional parameter cases may have a different RREF.', ...value.steps.map((step) => `${step.label}: ${formatSymbolic(step.expression)}`)]); }
    setResult(output);
  } catch (cause) { setResult(''); setNotes([]); setError(cause instanceof Error ? cause.message : 'Symbolic calculation failed.'); } };
  const variables = useMemo(() => [...new Set([...expression.matchAll(/[A-Za-z_][A-Za-z_0-9]*/g)].map((match) => match[0]))], [expression]);
  const insertIntoActive = (value: string) => { if (activeTarget.current === 'expression') setExpression(value); else if (activeTarget.current === 'a') setTextA(value); else setTextB(value); };
  const normalizePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => { const text = event.clipboardData.getData('text'); const normalized = normalizePastedMathInput(text, 'symbolic'); if (text === normalized) return; event.preventDefault(); const input = event.currentTarget; const start = input.selectionStart ?? input.value.length; const next = replaceSelection(input.value, start, input.selectionEnd ?? start, normalized); if (activeTarget.current === 'a') setTextA(next); else setTextB(next); requestAnimationFrame(() => input.setSelectionRange(start + normalized.length, start + normalized.length)); };
  const resultDocument = useMemo(() => ({ title: 'Symbolic calculation', operationId: `symbolic.${operation}`, arithmeticMode: 'Exact symbolic', inputs: [{ label: 'Input', value: matrixOp ? textA : expression }, ...(needsB ? [{ label: 'Input B', value: textB }] : [])], result, assumptions: notes.filter((note) => /assumption|restriction|generic|nonzero|≠/i.test(note)), steps: notes.filter((note) => !/assumption|restriction|generic|nonzero|≠/i.test(note)).map((note, index) => ({ number: index + 1, operation: 'Symbolic step', explanation: note })) }), [expression, matrixOp, needsB, notes, operation, result, textA, textB]);
  return <div className="symbolic-page"><header className="symbolic-heading"><span className="eyebrow">SYMBOLIC WORKSPACE</span><h1>Symbolic matrix mathematics</h1><p>Exact rational coefficients and polynomial expressions with explicit domain restrictions.</p></header>
    <section className="symbolic-workspace"><label>Operation<select value={operation} onChange={(event) => { setOperation(event.target.value as Operation); setResult(''); setError(''); }} aria-label="Symbolic operation">{operations.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      {operation === 'simplify' ? <label>Expression<SymbolicExpressionInput value={expression} onChange={setExpression} inputRef={activeInput} onFocus={() => { activeTarget.current = 'expression'; }} /><small>Supported variables: {variables.join(', ') || 'none yet'}. Greek letters are entered by name and shown with their symbol in the preview.</small></label> : <><label>Matrix A<textarea ref={activeInput} onFocus={() => { activeTarget.current = 'a'; }} onPaste={normalizePaste} value={textA} onChange={(event) => setTextA(event.target.value)} rows={4} spellCheck={false} aria-label="Symbolic matrix A"/><small>Separate columns with spaces or commas and rows with new lines. Each entry is a safe symbolic expression.</small></label>{needsB && <label>Matrix B<textarea onFocus={(event) => { activeInput.current = event.currentTarget; activeTarget.current = 'b'; }} onPaste={normalizePaste} value={textB} onChange={(event) => setTextB(event.target.value)} rows={4} spellCheck={false} aria-label="Symbolic matrix B"/></label>}</>}
      <MathInputAssistance context="symbolic" activeInput={activeInput} onInsert={insertIntoActive} />
      <button className="calculator-run" type="button" onClick={run}>Calculate symbolically</button>{error && <p className="symbolic-error" role="alert">{error}</p>}
      {result && <section className="symbolic-result" aria-live="polite"><header className="solution-viewer-header"><h2>Exact symbolic result</h2><ExportControl document={resultDocument} /><RecordCalculation document={resultDocument} /></header><pre>{result}</pre>{notes.length > 0 && <details open><summary>Restrictions and steps</summary><ul>{notes.map((note,index) => <li key={`${index}-${note}`}>{note}</li>)}</ul></details>}</section>}
    </section><aside className="symbolic-limits"><strong>Supported scope</strong><p>Expressions: up to 512 characters, 256 tokens, degree 16, and 128 terms. Matrix entries: at most 6×6; cofactor determinant, adjugate, inverse, and characteristic polynomial: order at most 4. Symbolic RREF reports only its generic pivot path and assumptions.</p><Link to="/learn/symbolic-expressions">Study symbolic expressions</Link></aside></div>;
}
