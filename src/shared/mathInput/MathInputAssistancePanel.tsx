import { type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { getMathInputCapability, type MathInputContext } from './capabilities';
import { useMathAssistancePreference } from './mathAssistanceContext';

type EditableInput = HTMLInputElement | HTMLTextAreaElement;
interface MathInputAssistancePanelProps { readonly context: MathInputContext; readonly activeInput: RefObject<EditableInput | null>; readonly onInsert: (value: string) => void; }

export function MathInputAssistancePanel({ context, activeInput, onInsert }: MathInputAssistancePanelProps) {
  const capability = getMathInputCapability(context);
  const { mode } = useMathAssistancePreference();
  const insert = (text: string, selection?: readonly [number, number]) => {
    const input = activeInput.current;
    if (!input || input.disabled || input.readOnly) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    const value = `${input.value.slice(0, start)}${text}${input.value.slice(end)}`;
    onInsert(value);
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + (selection?.[0] ?? text.length), start + (selection?.[1] ?? text.length)); });
  };
  return <div className={`math-input-help-content ${mode}`}>
    {mode === 'beginner' && <p className="math-input-examples">Examples: {capability.examples.map((example) => <code key={example}>{example}</code>)}</p>}
    <div className="math-symbol-keyboard" role="group" aria-label={`${capability.label} symbols`}>
      {capability.symbols.map((symbol) => <button type="button" key={`${symbol.insert}-${symbol.accessibleName}`} aria-label={`Insert ${symbol.accessibleName}`} title={`Insert ${symbol.accessibleName}`} onMouseDown={(event) => event.preventDefault()} onClick={() => insert(symbol.insert)}>{symbol.label}</button>)}
    </div>
    <div className="math-input-templates" aria-label="Expression templates">
      {capability.templates.map((template) => <button type="button" className="subtle-button" key={template.label} onMouseDown={(event) => event.preventDefault()} onClick={() => insert(template.text, template.selectStart === undefined ? undefined : [template.selectStart, template.selectEnd ?? template.selectStart])}>{template.label}</button>)}
    </div>
    <Link to="/help#math-input-syntax">Open the mathematical input reference</Link>
  </div>;
}
