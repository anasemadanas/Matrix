function symbolicFraction(text: string): readonly [string, string] | undefined {
  if (!text.startsWith('(')) return undefined;
  let depth = 0;
  let numeratorEnd = -1;
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === '(') depth += 1;
    else if (text[index] === ')') { depth -= 1; if (depth === 0) { numeratorEnd = index; break; } }
  }
  if (numeratorEnd < 0 || text[numeratorEnd + 1] !== '/' || text[numeratorEnd + 2] !== '(' || !text.endsWith(')')) return undefined;
  const numerator = text.slice(1, numeratorEnd);
  const denominator = text.slice(numeratorEnd + 3, -1);
  return denominator ? [numerator, denominator] : undefined;
}

function powerNotation(text: string) {
  return text.split(/(\^\d+)/g).filter(Boolean).map((part, index) => part.startsWith('^') ? <sup key={`${part}-${index}`}>{part.slice(1)}</sup> : <span key={`${part}-${index}`}>{part}</span>);
}

export function MathInputNotation({ text }: { readonly text: string }) {
  const exactFraction = text.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  const symbolicParts = exactFraction ? undefined : symbolicFraction(text);
  const numerator = exactFraction?.[1] ?? symbolicParts?.[0];
  const denominator = exactFraction?.[2] ?? symbolicParts?.[1];
  if (numerator !== undefined && denominator !== undefined && denominator !== '0') return <span className="input-math-fraction" role="math" aria-label={`${numerator} over ${denominator}`}><span>{powerNotation(numerator)}</span><span aria-hidden="true" /><span>{powerNotation(denominator)}</span></span>;
  return <span role="math" aria-label={text}>{powerNotation(text)}</span>;
}
