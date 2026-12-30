export interface VectorInputProps {
  readonly label: string;
  readonly values: readonly string[];
  readonly onChange: (values: readonly string[]) => void;
}

export function VectorInput({ label, values, onChange }: VectorInputProps) {
  const activeInput = useRef<HTMLInputElement | null>(null);
  const activeIndex = useRef(0);
  const insert = (value: string) => { const next = [...values]; next[activeIndex.current] = value; onChange(next); };
  return <fieldset className="vector-input-card"><legend>{label}</legend><div className="vector-components">{values.map((value, index) => <label className="vector-component" key={index}><span>{index + 1}</span><input type="text" inputMode="decimal" aria-label={`${label} component ${index + 1}`} value={value} onFocus={(event) => { activeInput.current = event.currentTarget; activeIndex.current = index; }} onPaste={(event) => { const text = event.clipboardData.getData('text'); const normalized = normalizePastedMathInput(text, 'decimal'); if (text === normalized) return; event.preventDefault(); event.currentTarget.setRangeText(normalized, event.currentTarget.selectionStart ?? value.length, event.currentTarget.selectionEnd ?? value.length, 'end'); event.currentTarget.dispatchEvent(new Event('input', { bubbles: true })); }} onChange={(event) => { const next = [...values]; next[index] = event.target.value; onChange(next); }} placeholder="0" /></label>)}</div><MathInputAssistance context="decimal" activeInput={activeInput} onInsert={insert} /></fieldset>;
}

import { useRef } from 'react';
import { MathInputAssistance } from '../../../shared/mathInput/MathInputAssistance';
import { normalizePastedMathInput } from '../../../shared/mathInput/normalizeMathInput';
