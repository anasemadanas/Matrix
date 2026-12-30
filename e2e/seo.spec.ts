import { expect, test } from '@playwright/test';

test('calculator routes receive distinct metadata and structured data', async ({ page }) => {
  await page.goto('/determinant');
  await expect(page).toHaveTitle(/Determinant \| Matrix Workspace/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /determinant/i);
  const types = await page.locator('#route-structured-data').evaluate((node) => JSON.parse(node.textContent ?? '[]').map((item: { '@type': string }) => item['@type']));
  expect(types).toContain('WebApplication');
  expect(types).toContain('BreadcrumbList');

  await page.goto('/inverse');
  await expect(page).toHaveTitle(/Inverse \| Matrix Workspace/);
  await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content', /determinant/i);
});

test('lesson and privacy pages are discoverable; workspace and missing routes are noindex', async ({ page }) => {
  await page.goto('/learn/matrix-multiplication');
  await expect(page.getByRole('heading', { level: 1, name: 'Matrix Multiplication' })).toBeVisible();
  await expect(page).toHaveTitle(/Matrix Multiplication/);
  await expect.poll(async () => page.locator('#route-structured-data').evaluate((node) => node.textContent ?? '')).toContain('LearningResource');

  await page.goto('/privacy');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1, name: 'Linear algebra, clearly' })).toBeVisible();
  await page.goto('/help');
  await expect(page.getByRole('heading', { level: 1, name: 'Using Matrix Workspace' })).toBeVisible();
  await page.goto('/workspace');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await page.goto('/not-a-real-route');
  await expect(page.getByRole('heading', { level: 1, name: 'This page isn’t here' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
});
