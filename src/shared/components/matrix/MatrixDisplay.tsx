import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Matrix } from '../../../core/matrix/types/Matrix';

function matrixToText(matrix: Matrix): string { return matrix.map((row) => row.join('\t')).join('\n'); }

export function MatrixDisplay({ matrix, label, copyable = true, heatmap = false }: { readonly matrix: Matrix; readonly label?: string; readonly copyable?: boolean; readonly heatmap?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const maxMagnitude = matrix.flat().reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 0);
  const copy = async () => { try { await navigator.clipboard.writeText(matrixToText(matrix)); setCopied(true); setCopyError(false); window.setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); setCopyError(true); } };
  return <div className="shared-matrix-display">{label && <div className="shared-matrix-title"><strong>{label}</strong>{copyable && <button className="icon-action" onClick={copy} aria-label={`Copy ${label}`} title="Copy matrix as tab-separated values">{copied ? <Check size={14} /> : <Copy size={14} />}</button>}</div>}{copyError && <span className="copy-feedback" role="status">Clipboard access is unavailable in this browser context.</span>}<div className="shared-matrix-frame"><span aria-hidden="true">[</span><table><tbody>{matrix.map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td key={columnIndex} style={heatmap ? { backgroundColor: `rgba(94, 132, 88, ${maxMagnitude === 0 ? 0.04 : 0.04 + 0.16 * Math.abs(value) / maxMagnitude})` } : undefined} title={heatmap ? `Magnitude ${Math.abs(value)}` : undefined}>{Number.isFinite(value) ? Number(value.toPrecision(7)) : String(value)}</td>)}</tr>)}</tbody></table><span aria-hidden="true">]</span></div>{heatmap && <span className="heatmap-key">CELL SHADE · RELATIVE MAGNITUDE</span>}</div>;
}
