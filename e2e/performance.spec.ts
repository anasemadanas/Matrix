import { expect, test } from '@playwright/test';

test('measures synchronous and worker SVD with a main-thread timer probe', async ({ page }) => {
  test.skip(Boolean(process.env.PLAYWRIGHT_USE_PREVIEW), 'This source-module benchmark runs against Vite development modules; production routing and loading are covered separately.');
  await page.goto('/decomposition/svd');
  const metrics = await page.evaluate(async () => {
    const registryUrl = new URL('/src/core/decompositions/registry.ts', location.origin).href;
    const clientUrl = new URL('/src/features/performance/workers/client.ts', location.origin).href;
    const { decompositionRegistry } = await import(registryUrl) as { decompositionRegistry: { get(id: string): { execute(input: { matrix: number[][] }): { value: { singularValues: readonly number[]; success: boolean; maxResidual: number } } } } };
    const { startWorkerCalculation } = await import(clientUrl) as { startWorkerCalculation(request: { operation: 'svd'; matrix: number[][] } | { operation: 'exact-system'; coefficients: string[][]; constants: string[]; method: 'gauss-jordan' } | { operation: 'symbolic-expression'; expression: string }): { promise: Promise<unknown> } };
    const samples = [];
    for (const size of [10, 20, 32]) {
      const matrix = Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => Math.sin(row * column + row / 3)));
      const syncTimerStart = performance.now();
      const syncTimer = new Promise<number>((resolve) => setTimeout(() => resolve(performance.now() - syncTimerStart), 0));
      const syncStart = performance.now();
      const syncResult = decompositionRegistry.get('decomposition.svd-jacobi')!.execute({ matrix }).value;
      const syncMs = performance.now() - syncStart;
      const syncTimerDelayMs = await syncTimer;
      const workerTimerStart = performance.now();
      const workerTimer = new Promise<number>((resolve) => setTimeout(() => resolve(performance.now() - workerTimerStart), 0));
      const workerStart = performance.now();
      const workerResult = await startWorkerCalculation({ operation: 'svd', matrix }).promise;
      const workerRoundTripMs = performance.now() - workerStart;
      const workerTimerDelayMs = await workerTimer;
      const maxDifference = Math.max(...syncResult.singularValues.map((value, index) => Math.abs(value - workerResult.singularValues[index]!)));
      samples.push({ size, syncMs, workerRoundTripMs, syncTimerDelayMs, workerTimerDelayMs, maxDifference, syncVerified: syncResult.success, workerVerified: workerResult.success, residual: workerResult.maxResidual });
    }
    const exactUrl = new URL('/src/core/exact/linearAlgebra.ts', location.origin).href;
    const rationalUrl = new URL('/src/core/exact/rational.ts', location.origin).href;
    const exact = await import(exactUrl) as { solveExactSystem(a: { numerator: bigint; denominator: bigint; exact: true }[][], b: { numerator: bigint; denominator: bigint; exact: true }[]): { particular?: readonly { numerator: bigint; denominator: bigint; exact: true }[] } };
    const rational = await import(rationalUrl) as { parseRational(value: string): { numerator: bigint; denominator: bigint; exact: true }; formatRational(value: { numerator: bigint; denominator: bigint; exact: true }): string };
    const coefficients = Array.from({ length: 8 }, (_, row) => Array.from({ length: 8 }, (_, column) => rational.parseRational(row === column ? '1' : '0')));
    const constants = Array.from({ length: 8 }, (_, index) => rational.parseRational(`${index + 1}/3`));
    const exactSync = exact.solveExactSystem(coefficients, constants).particular!.map(rational.formatRational);
    const exactWorker = await startWorkerCalculation({ operation: 'exact-system', coefficients: coefficients.map((row) => row.map(rational.formatRational)), constants: constants.map(rational.formatRational), method: 'gauss-jordan' }).promise as { particular: readonly string[] };
    const expression = '(x^2-1)/(x-1)';
    const symbolicWorker = await startWorkerCalculation({ operation: 'symbolic-expression', expression }).promise as { expression: string; restrictions: readonly string[] };
    const heap = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize;
    return { samples, heapBytes: heap, exactSame: JSON.stringify(exactSync) === JSON.stringify(exactWorker.particular), symbolicExpected: symbolicWorker.expression === 'x + 1' && symbolicWorker.restrictions.length === 1 && symbolicWorker.restrictions[0]!.includes('x') };
  });
  for (const sample of metrics.samples) {
    console.log(`${sample.size}×${sample.size} SVD sync ${sample.syncMs.toFixed(2)} ms; worker ${sample.workerRoundTripMs.toFixed(2)} ms; timer delay ${sample.syncTimerDelayMs.toFixed(2)} ms sync vs ${sample.workerTimerDelayMs.toFixed(2)} ms worker; Δσ ${sample.maxDifference}; verified ${sample.syncVerified}/${sample.workerVerified}; residual ${sample.residual}`);
    expect(sample.syncVerified).toBe(sample.workerVerified);
    expect(sample.maxDifference).toBeLessThan(1e-10);
    expect(sample.residual).toBeLessThan(1e-8);
  }
  expect(metrics.exactSame).toBe(true);
  expect(metrics.symbolicExpected).toBe(true);
  console.log(`Chromium used JS heap snapshot: ${metrics.heapBytes ?? 'unavailable'}`);
});
