import { createContext, useContext } from 'react';

export type AssistanceMode = 'beginner' | 'compact';
export interface AssistancePreference { readonly mode: AssistanceMode; readonly toggle: () => void; }
export const PreferenceContext = createContext<AssistancePreference | null>(null);

export function useMathAssistancePreference(): AssistancePreference {
  const value = useContext(PreferenceContext);
  if (!value) throw new Error('Math input assistance must be used inside its preference provider.');
  return value;
}
