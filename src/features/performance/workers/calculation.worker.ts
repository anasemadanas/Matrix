/// <reference lib="webworker" />
import { runWorkerCalculation } from './runWorkerCalculation';
import type { WorkerCalculationMessage, WorkerCalculationRequest } from './protocol';

const workerScope: DedicatedWorkerGlobalScope = self as unknown as DedicatedWorkerGlobalScope;
workerScope.onmessage = (event: MessageEvent<WorkerCalculationRequest>) => {
  const request = event.data;
  try {
    let lastProgressAt = 0;
    const result = runWorkerCalculation(request, (progress) => {
      const now = performance.now();
      if (progress.completed === progress.total || now - lastProgressAt >= 80) { lastProgressAt = now; workerScope.postMessage(progress); }
    });
    const message: WorkerCalculationMessage = { requestId: request.requestId, type: 'result', result };
    workerScope.postMessage(message);
  } catch (cause) {
    const message: WorkerCalculationMessage = { requestId: request.requestId, type: 'error', message: cause instanceof Error ? cause.message : 'Worker calculation failed.' };
    workerScope.postMessage(message);
  }
};
