import { lazy, Suspense, useState, type RefObject } from 'react';
import { getMathInputCapability, type MathInputContext } from './capabilities';
import { useMathAssistancePreference } from './mathAssistanceContext';

type EditableInput = HTMLInputElement | HTMLTextAreaElement;
interface MathInputAssistanceProps { readonly context: MathInputContext; readonly activeInput: RefObject<EditableInput | null>; readonly onInsert: (value: string) => void; }
const MathInputAssistancePanel = lazy(() => import('./MathInputAssistancePanel').then((module) => ({ default: module.MathInputAssistancePanel })));

export function MathInputAssistance({ context, activeInput, onInsert }: MathInputAssistanceProps) {
  const [open, setOpen] = useState(false);
  const { mode } = useMathAssistancePreference();
  const capability = getMathInputCapability(context);
  return <div className={`math-input-assistance ${mode}`}>
    {mode === 'beginner' && <p className="math-input-short-hint">{capability.summary}</p>}
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary>{context === 'symbolic' ? 'Symbol keyboard and syntax' : 'Input help and symbols'}</summary>
    {open && <Suspense fallback={<p role="status">Loading input help…</p>}><MathInputAssistancePanel context={context} activeInput={activeInput} onInsert={onInsert} /></Suspense>}
    </details>
  </div>;
}
