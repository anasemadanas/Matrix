import type { MathInputContext } from './capabilities';

const greekNames: Readonly<Record<string, string>> = {
  α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', θ: 'theta', λ: 'lambda', μ: 'mu', σ: 'sigma', φ: 'phi', ω: 'omega',
  Α: 'Alpha', Β: 'Beta', Γ: 'Gamma', Δ: 'Delta', Θ: 'Theta', Λ: 'Lambda', Μ: 'Mu', Σ: 'Sigma', Φ: 'Phi', Ω: 'Omega',
};
const superscripts: Readonly<Record<string, string>> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

export function normalizePastedMathInput(value: string, context: MathInputContext): string {
  let normalized = value.replace(/[\u2212\u2012\u2013\u2014]/g, '-').replace(/[\u00a0\u2000-\u200b\u202f\u205f\u3000]/g, ' ');
  if (context !== 'symbolic') return normalized;
  normalized = normalized.replace(/[×·]/g, '*').replace(/÷/g, '/');
  normalized = normalized.replace(/[αβγδθλμσφωΑΒΓΔΘΛΜΣΦΩ]/g, (symbol) => greekNames[symbol] ?? symbol);
  return normalized.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (superscript) => `^${[...superscript].map((digit) => superscripts[digit] ?? digit).join('')}`);
}
