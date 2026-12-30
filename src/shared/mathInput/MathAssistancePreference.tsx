import { useMemo, useState, type ReactNode } from 'react';
import { PreferenceContext, type AssistanceMode } from './mathAssistanceContext';

export function MathAssistancePreferenceProvider({ children }: { readonly children: ReactNode }) {
  const [mode, setMode] = useState<AssistanceMode>(() => localStorage.getItem('matrix-input-assistance') === 'compact' ? 'compact' : 'beginner');
  const value = useMemo(() => ({ mode, toggle: () => setMode((current) => { const next = current === 'beginner' ? 'compact' : 'beginner'; localStorage.setItem('matrix-input-assistance', next); return next; }) }), [mode]);
  return <PreferenceContext.Provider value={value}>{children}</PreferenceContext.Provider>;
}
