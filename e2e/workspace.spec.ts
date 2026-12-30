import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase('matrix-workspace');
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => resolve();
  }));
});

test('local workspace saves calculations and matrices and exports a backup', async ({ page }) => {
  await page.goto('/operations/addition');
  await page.getByRole('button', { name: 'Saved matrices' }).first().click();
  await page.getByLabel('Save current as').fill('Identity seed');
  await page.getByRole('button', { name: 'Save current matrix' }).click();
  await expect(page.getByText('Saved locally.')).toBeVisible();
  await page.getByRole('button', { name: /calculate/i }).click();
  await expect(page.locator('.calculation-result-panel')).toBeVisible();
  await expect(page.locator('.workspace-inline-saved')).toBeVisible();
  await page.goto('/history');
  await expect(page.getByText('Addition', { exact: true }).first()).toBeVisible();
  await page.goto('/saved-matrices');
  await expect(page.getByRole('heading', { name: 'Identity seed' })).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export workspace backup' }).click();
  expect((await download).suggestedFilename()).toBe('matrix-workspace-backup.json');
});

test('saved exact matrices retain fraction and symbolic text', async ({ page }) => {
  await page.goto('/saved-matrices');
  await page.getByLabel('Name', { exact: true }).fill('Exact symbolic input');
  await page.getByLabel('Representation').selectOption('exact');
  await page.getByLabel('Matrix entries').fill('1/3 x^2\n0 1');
  await page.getByRole('button', { name: 'Save to workspace' }).click();
  await expect(page.getByText('1/3  x^2').last()).toBeVisible();
  await expect(page.getByText(/exact/)).toBeVisible();
});

test('large SVD can be cancelled without rendering a stale result', async ({ page }) => {
  await page.goto('/saved-matrices');
  const matrixText = Array.from({ length: 32 }, (_, row) => Array.from({ length: 32 }, (_, column) => Math.sin(row * column + row / 3).toString()).join(' ')).join('\n');
  await page.getByLabel('Name', { exact: true }).fill('Worker cancellation fixture');
  await page.getByLabel('Matrix entries').fill(matrixText);
  await page.getByRole('button', { name: 'Save to workspace' }).click();
  await page.goto('/decomposition/svd');
  await page.getByRole('button', { name: 'Saved matrices' }).click();
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(page.getByText('32 × 32', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel calculation' }).click();
  await expect(page.getByRole('alert')).toHaveText('Calculation cancelled.');
  await expect(page.locator('.matrix-result-card')).toHaveCount(0);
});
