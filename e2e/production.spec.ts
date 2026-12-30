import { expect, test } from '@playwright/test';

test('production preview supports direct public routes and refresh', async ({ browser }) => {
  test.skip(!process.env.PLAYWRIGHT_USE_PREVIEW, 'Production asset measurements require the Vite preview server.');
  const timings: { path: string; durationMs: number; scriptBytes: number }[] = [];
  const origins = new Set<string>();
  for (const path of ['/', '/determinant', '/learn/matrix-multiplication', '/decomposition/svd', '/symbolic', '/visualizations']) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('request', (request) => origins.add(new URL(request.url()).origin));
    const scripts: import('@playwright/test').Response[] = [];
    page.on('response', (response) => {
      if (response.status() === 200 && new URL(response.url()).pathname.endsWith('.js')) scripts.push(response);
    });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    const durationMs = await page.evaluate(() => performance.getEntriesByType('navigation')[0]?.duration ?? 0);
    const loadedScripts = await Promise.all(scripts.map(async (item) => (await item.body()).byteLength));
    timings.push({ path, durationMs, scriptBytes: loadedScripts.reduce((sum, size) => sum + size, 0) });
    await page.reload();
    await expect(page.locator('h1').first()).toBeVisible();
    await context.close();
  }
  expect(timings.every((item) => item.durationMs > 0 && item.scriptBytes < 1_000_000)).toBe(true);
  expect([...origins]).toEqual(['http://127.0.0.1:4173']);
  console.log(`Production preview route timing and JS resource bytes: ${JSON.stringify(timings)}`);
});

test('production preview runs a reference SVD in its emitted local worker', async ({ page }) => {
  test.skip(!process.env.PLAYWRIGHT_USE_PREVIEW, 'The emitted worker benchmark requires the production preview server.');
  const size = 32;
  const diagonal = Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => row === column ? String(size - row) : '0').join(' ')).join('\n');
  const workerRequests: string[] = [];
  page.on('request', (request) => { if (/calculation\.worker-[^/]+\.js$/.test(new URL(request.url()).pathname)) workerRequests.push(request.url()); });

  await page.goto('/saved-matrices');
  await page.getByLabel('Name', { exact: true }).fill('Phase 20 production worker fixture');
  await page.getByLabel('Matrix entries').fill(diagonal);
  await page.getByRole('button', { name: 'Save to workspace' }).click();
  await expect(page.getByText('Saved locally.')).toBeVisible();
  await page.goto('/decomposition/svd');
  await page.getByRole('button', { name: 'Saved matrices' }).click();
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(page.getByText('32 × 32', { exact: true })).toBeVisible();

  await page.evaluate(() => {
    const target = window as Window & { __phase20TimerDelay?: number };
    delete target.__phase20TimerDelay;
    const started = performance.now();
    window.setTimeout(() => { target.__phase20TimerDelay = performance.now() - started; }, 0);
  });
  const started = performance.now();
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.getByText('Verified', { exact: true })).toBeVisible({ timeout: 20_000 });
  const elapsedMs = performance.now() - started;
  const timerDelayMs = await page.evaluate(() => (window as Window & { __phase20TimerDelay?: number }).__phase20TimerDelay ?? -1);
  const resultText = await page.locator('.matrix-result-card').innerText();
  expect(resultText).toContain('Singular values: 32.0000, 31.0000');
  expect(resultText).toContain('Maximum reconstruction residual: 0');
  expect(resultText).toContain('Convergence: converged');
  expect(workerRequests).toHaveLength(1);
  expect(new URL(workerRequests[0]!).origin).toBe(new URL(page.url()).origin);
  expect(timerDelayMs).toBeGreaterThanOrEqual(0);
  console.log(`Production SVD worker 32×32 diagonal reference: ${elapsedMs.toFixed(1)} ms round trip; ${timerDelayMs.toFixed(1)} ms timer delay; local worker loaded.`);
});
