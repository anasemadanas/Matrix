import type { WorkerCalculationInput, WorkerCalculationMessage, WorkerCalculationRequest } from './protocol';
import type { WorkerCalculationResult, WorkerProgress } from './runWorkerCalculation';

export interface WorkerCalculationTask { readonly requestId: string; readonly promise: Promise<WorkerCalculationResult>; cancel(): void; }
let requestSequence = 0;

export function startWorkerCalculation(request: WorkerCalculationInput, onProgress?: (progress: WorkerProgress) => void): WorkerCalculationTask {
  const requestId = globalThis.crypto?.randomUUID?.() ?? `calculation-${Date.now()}-${++requestSequence}`;
  let worker: Worker;
  try { worker = new Worker(new URL('./calculation.worker.ts', import.meta.url), { type: 'module', name: `matrix-${request.operation}` }); }
  catch (cause) { throw new Error(cause instanceof Error ? `Could not start a calculation worker: ${cause.message}` : 'Could not start a calculation worker.'); }
  let settled = false;
  let resolveResult!: (result: WorkerCalculationResult) => void;
  let rejectResult!: (error: Error) => void;
  const promise = new Promise<WorkerCalculationResult>((resolve, reject) => { resolveResult = resolve; rejectResult = reject; });
  const finish = () => { settled = true; clearTimeout(timeout); worker.terminate(); };
  const timeout = window.setTimeout(() => { if (!settled) { finish(); rejectResult(new Error('Worker calculation exceeded the 60-second resource limit.')); } }, 60_000);
  worker.onmessage = (event: MessageEvent<WorkerCalculationMessage>) => {
    const message = event.data;
    if (message.requestId !== requestId || settled) return;
    if (message.type === 'progress') { onProgress?.(message); return; }
    finish();
    if (message.type === 'error') rejectResult(new Error(message.message)); else resolveResult(message.result as WorkerCalculationResult);
  };
  worker.onerror = (event) => { if (settled) return; finish(); rejectResult(new Error(event.message || 'The calculation worker failed unexpectedly.')); };
  worker.onmessageerror = () => { if (settled) return; finish(); rejectResult(new Error('The calculation worker returned an unreadable message.')); };
  const fullRequest = { ...request, requestId } as WorkerCalculationRequest;
  try { worker.postMessage(fullRequest); }
  catch (cause) { finish(); rejectResult(cause instanceof Error ? new Error(`Could not send calculation to worker: ${cause.message}`) : new Error('Could not send calculation to worker.')); }
  return { requestId, promise, cancel: () => { if (settled) return; finish(); rejectResult(new DOMException('Calculation cancelled.', 'AbortError')); } };
}
