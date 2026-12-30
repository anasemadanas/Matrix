import { afterEach, describe, expect, it, vi } from 'vitest';
import { startWorkerCalculation } from './client';
import type { WorkerCalculationMessage } from './protocol';

class FakeWorker {
  static latest: FakeWorker | undefined;
  static failToStart = false;
  onmessage: ((event: MessageEvent<WorkerCalculationMessage>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: ((event: MessageEvent) => void) | null = null;
  terminated = false;
  sent: unknown;
  constructor() { if (FakeWorker.failToStart) throw new Error('blocked'); FakeWorker.latest = this; }
  postMessage(message: unknown) { this.sent = message; }
  terminate() { this.terminated = true; }
  emit(data: WorkerCalculationMessage) { this.onmessage?.({ data } as MessageEvent<WorkerCalculationMessage>); }
}

describe('worker client lifecycle', () => {
  afterEach(() => { vi.unstubAllGlobals(); FakeWorker.latest = undefined; FakeWorker.failToStart = false; });
  it('sends an identified request and resolves its result', async () => {
    vi.stubGlobal('Worker', FakeWorker as unknown as typeof Worker);
    const task = startWorkerCalculation({ operation: 'symbolic-expression', expression: 'x+1' });
    const sent = FakeWorker.latest?.sent as { requestId: string; operation: string };
    expect(sent.operation).toBe('symbolic-expression');
    FakeWorker.latest?.emit({ requestId: sent.requestId, type: 'result', result: { expression: 'x + 1', restrictions: [] } });
    await expect(task.promise).resolves.toEqual({ expression: 'x + 1', restrictions: [] });
    expect(FakeWorker.latest?.terminated).toBe(true);
  });
  it('reports progress and rejects cancelled work after terminating the worker', async () => {
    vi.stubGlobal('Worker', FakeWorker as unknown as typeof Worker);
    const onProgress = vi.fn();
    const task = startWorkerCalculation({ operation: 'svd', matrix: [[1]] }, onProgress);
    const sent = FakeWorker.latest?.sent as { requestId: string };
    FakeWorker.latest?.emit({ requestId: sent.requestId, type: 'progress', stage: 'Jacobi SVD sweeps', completed: 2, total: 4 });
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ completed: 2, total: 4 }));
    task.cancel();
    await expect(task.promise).rejects.toMatchObject({ name: 'AbortError' });
    expect(FakeWorker.latest?.terminated).toBe(true);
  });
  it('surfaces worker initialization failures', () => {
    FakeWorker.failToStart = true; vi.stubGlobal('Worker', FakeWorker as unknown as typeof Worker);
    expect(() => startWorkerCalculation({ operation: 'symbolic-expression', expression: 'x' })).toThrow(/Could not start/);
  });
});
