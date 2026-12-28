import { Minus, Plus } from 'lucide-react';

export function VectorDimensionControl({ value, onChange }: { readonly value: number; readonly onChange: (value: number) => void }) {
  return <div className="vector-dimension"><span>DIMENSION</span><div><button aria-label="Decrease vector dimension" disabled={value <= 1} onClick={() => onChange(Math.max(1, value - 1))}><Minus size={13} /></button><strong>{value}D</strong><button aria-label="Increase vector dimension" disabled={value >= 12} onClick={() => onChange(Math.min(12, value + 1))}><Plus size={13} /></button></div></div>;
}
