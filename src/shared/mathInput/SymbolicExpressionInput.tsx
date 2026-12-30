import { useEffect, useId, useMemo, useState, type RefObject } from 'react';
import { formatSymbolic, parseSymbolicExpression, symbolicRestrictions } from '../../core/symbolic/expressions';
import { getMathInputCapability } from './capabilities';
import { normalizePastedMathInput } from './normalizeMathInput';
import { MathInputNotation } from './MathInputNotation';
import { replaceSelection } from './replaceSelection';

interface SymbolicExpressionInputProps { readonly value: string; readonly onChange: (value: string) => void; readonly inputRef: RefObject<HTMLTextAreaElement | null>; readonly onFocus: () => void; }

export function SymbolicExpressionInput({ value, onChange, inputRef, onFocus }: SymbolicExpressionInputProps) {
  const [cursor, setCursor] = useState(0);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [previewValue, setPreviewValue] = useState(value);
  const suggestionId = useId();
  const capability = getMathInputCapability('symbolic');
  const prefix = value.slice(0, cursor).match(/[A-Za-z_][A-Za-z_0-9]*$/)?.[0] ?? '';
  const suggestions = useMemo(() => {
    if (prefix.length <= 1) return [];
    const knownVariables = [...new Set([...value.matchAll(/[A-Za-z_][A-Za-z_0-9]*/g)].map((match) => match[0]))].filter((name) => name !== prefix)
      .map((name) => ({ trigger: name, text: name, display: `${name} (existing variable)` }));
    return [...capability.suggestions, ...knownVariables]
      .filter((item, index, list) => item.trigger.toLowerCase().startsWith(prefix.toLowerCase()) && list.findIndex((candidate) => candidate.trigger === item.trigger) === index);
  }, [capability.suggestions, prefix, value]);
  const preview = useMemo(() => {
    if (previewValue !== value || !value.trim()) return undefined;
    try { const parsed = parseSymbolicExpression(value); const expression = formatSymbolic(parsed).replace(/\b(alpha|beta|gamma|delta|theta|lambda|mu|sigma|phi|omega)\b/g, (name) => ({ alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', theta: 'θ', lambda: 'λ', mu: 'μ', sigma: 'σ', phi: 'φ', omega: 'ω' })[name] ?? name); return { expression, restrictions: symbolicRestrictions(parsed) }; }
    catch { return undefined; }
  }, [previewValue, value]);

  useEffect(() => { const timer = window.setTimeout(() => setPreviewValue(value), 220); return () => window.clearTimeout(timer); }, [value]);
  const acceptSuggestion = (index: number) => {
    const input = inputRef.current;
    const suggestion = suggestions[index];
    if (!input || !suggestion) return;
    const start = (input.selectionStart ?? cursor) - prefix.length;
    const end = input.selectionEnd ?? cursor;
    onChange(`${value.slice(0, start)}${suggestion.text}${value.slice(end)}`);
    const nextCursor = start + suggestion.text.length;
    setCursor(nextCursor);
    setShowSuggestions(false);
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(nextCursor, nextCursor); });
  };
  return <div className="symbolic-input-assist"><textarea ref={inputRef} value={value} onFocus={(event) => { onFocus(); setCursor(event.currentTarget.selectionStart); setShowSuggestions(true); }} onClick={(event) => { setCursor(event.currentTarget.selectionStart); setShowSuggestions(true); }} onKeyUp={(event) => { setCursor(event.currentTarget.selectionStart); if (event.key === 'Escape' || event.key === 'Enter' || event.key === 'Tab') setShowSuggestions(false); else if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') setShowSuggestions(true); }} onChange={(event) => { onChange(event.target.value); setCursor(event.target.selectionStart); setShowSuggestions(true); setActiveSuggestion(0); }} onPaste={(event) => { const text = event.clipboardData.getData('text'); const normalized = normalizePastedMathInput(text, 'symbolic'); if (text === normalized) return; event.preventDefault(); const input = event.currentTarget; const start = input.selectionStart ?? value.length; onChange(replaceSelection(value, start, input.selectionEnd ?? start, normalized)); setCursor(start + normalized.length); requestAnimationFrame(() => input.setSelectionRange(start + normalized.length, start + normalized.length)); }} onKeyDown={(event) => { if (!suggestions.length || !showSuggestions) return; if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setActiveSuggestion((current) => (current + (event.key === 'ArrowDown' ? 1 : suggestions.length - 1)) % suggestions.length); } else if (event.key === 'Enter' || event.key === 'Tab') { event.preventDefault(); acceptSuggestion(activeSuggestion); } else if (event.key === 'Escape') setShowSuggestions(false); }} rows={3} spellCheck={false} aria-label="Symbolic expression" aria-autocomplete="list" aria-expanded={showSuggestions && suggestions.length > 0} aria-controls={showSuggestions && suggestions.length ? suggestionId : undefined} aria-activedescendant={showSuggestions && suggestions.length ? `${suggestionId}-${activeSuggestion}` : undefined} />
    {showSuggestions && suggestions.length > 0 && <div className="symbolic-suggestions" id={suggestionId} role="listbox" aria-label="Supported variable suggestions">{suggestions.map((suggestion, index) => <button type="button" role="option" aria-selected={index === activeSuggestion} id={`${suggestionId}-${index}`} key={suggestion.trigger} onMouseDown={(event) => event.preventDefault()} onClick={() => acceptSuggestion(index)}>{suggestion.display}</button>)}</div>}
    <p className="visually-hidden" aria-live="polite">{showSuggestions && suggestions.length ? `${suggestions.length} variable suggestions available. Use arrow keys, then Enter or Tab to accept.` : ''}</p>
    <div className="symbolic-expression-preview" aria-live="polite"><strong>Exact symbolic preview</strong>{preview ? <><code><MathInputNotation text={preview.expression} /></code>{preview.restrictions.length > 0 && <small>Domain restrictions: {preview.restrictions.join(', ')}</small>}</> : <small>{previewValue === value ? 'Enter a complete supported expression to preview it.' : 'Preview updates after you pause typing.'}</small>}</div>
  </div>;
}
