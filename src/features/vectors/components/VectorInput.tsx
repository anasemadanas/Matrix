export interface VectorInputProps {
  readonly label: string;
  readonly values: readonly string[];
  readonly onChange: (values: readonly string[]) => void;
}

export function VectorInput({ label, values, onChange }: VectorInputProps) {
  return <fieldset className="vector-input-card"><legend>{label}</legend><div className="vector-components">{values.map((value, index) => <label className="vector-component" key={index}><span>{index + 1}</span><input type="text" inputMode="decimal" aria-label={`${label} component ${index + 1}`} value={value} onChange={(event) => { const next = [...values]; next[index] = event.target.value; onChange(next); }} placeholder="0" /></label>)}</div></fieldset>;
}

