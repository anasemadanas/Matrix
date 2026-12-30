import { expect, test } from '@playwright/test';

test('matrix calculation, exact fractions, symbolic expressions, and visualizations work', async ({ page }) => {
  await page.goto('/determinant');
  await page.getByRole('button', { name: 'Calculate determinant' }).click();
  await expect(page.locator('.calculation-scalar')).toHaveText('-2');

  await page.goto('/systems');
  await page.getByRole('textbox', { name: 'Equation 1, coefficient x1' }).fill('2/2');
  await page.getByRole('button', { name: 'Solve system' }).click();
  await expect(page.getByText('Exact verification passed')).toBeVisible();

  await page.goto('/symbolic');
  await page.getByRole('textbox', { name: 'Symbolic expression' }).fill('(x^2-1)/(x-1)');
  await page.getByRole('button', { name: 'Calculate symbolically' }).click();
  await expect(page.locator('.symbolic-result')).toContainText('x + 1');

  await page.goto('/visualizations');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
