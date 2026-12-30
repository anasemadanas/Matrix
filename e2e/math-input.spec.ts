import { expect, test } from '@playwright/test';

test('matrix symbol keyboard inserts at the current cursor and lets partial numbers remain editable', async ({ page }) => {
  await page.goto('/determinant');
  const cell = page.getByRole('textbox', { name: /row 1, column 1/i }).first();
  await cell.fill('');
  await cell.focus();
  await page.getByText('Input help and symbols').click();
  const minus = page.getByRole('button', { name: 'Insert minus sign' });
  await expect(minus).toBeVisible();
  await minus.click();
  await expect(cell).toHaveValue('-');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await cell.press('2');
  await expect(cell).toHaveValue('-2');
});

test('matrix identity template asks before overwriting entered values', async ({ page }) => {
  await page.goto('/determinant');
  const cell = page.getByRole('textbox', { name: /row 1, column 1/i }).first();
  await cell.fill('5');
  page.once('dialog', (dialog) => void dialog.dismiss());
  await page.getByRole('button', { name: 'I', exact: true }).click();
  await expect(cell).toHaveValue('5');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'I', exact: true }).click();
  await expect(cell).toHaveValue('1');
});

test('calculator verified example preserves edits when dismissed and replaces them when accepted', async ({ page }) => {
  await page.goto('/determinant');
  const cell = page.getByRole('textbox', { name: /row 1, column 1/i }).first();
  await cell.fill('9');
  page.once('dialog', (dialog) => void dialog.dismiss());
  await page.getByRole('button', { name: 'Try verified example' }).click();
  await expect(cell).toHaveValue('9');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Try verified example' }).click();
  await expect(page.getByRole('textbox', { name: /row 1, column 1/i }).first()).toHaveValue('1');
});

test('symbolic autocomplete accepts a Greek variable and previews parsed notation', async ({ page }) => {
  await page.goto('/symbolic');
  const expression = page.getByRole('textbox', { name: 'Symbolic expression' });
  await expression.fill('lam');
  const suggestion = page.getByRole('option', { name: 'lambda (λ)' });
  await expect(suggestion).toBeVisible();
  await suggestion.click();
  await expect(expression).toHaveValue('lambda');
  await expect(page.getByText('λ', { exact: true })).toBeVisible();
  await expression.fill('1/3');
  await expect(page.locator('.symbolic-expression-preview .input-math-fraction')).toBeVisible();
  await expression.fill('x^2');
  await expect(page.locator('.symbolic-expression-preview sup')).toHaveText('2');
});

test('symbolic autocomplete supports arrow keys, Enter, and Escape', async ({ page }) => {
  await page.goto('/symbolic');
  const expression = page.getByRole('textbox', { name: 'Symbolic expression' });
  await expression.fill('the');
  const suggestion = page.getByRole('option', { name: 'theta (θ)' });
  await expect(suggestion).toBeVisible();
  await expression.press('ArrowDown');
  await expression.press('Enter');
  await expect(expression).toHaveValue('theta');
  await expect(page.getByRole('option', { name: 'theta (θ)' })).toHaveCount(0);
  await expression.fill('sig');
  await expect(page.getByRole('option', { name: 'sigma (σ)' })).toBeVisible();
  await expression.press('Escape');
  await expect(page.getByRole('option', { name: 'sigma (σ)' })).toHaveCount(0);
});

test('exact system fraction template inserts at the active coefficient selection', async ({ page }) => {
  await page.goto('/systems');
  const coefficient = page.getByRole('textbox', { name: 'Equation 1, coefficient x1' }).first();
  await coefficient.fill('');
  await coefficient.focus();
  await page.getByText('Input help and symbols').click();
  const fraction = page.getByRole('button', { name: 'Fraction', exact: true });
  await expect(fraction).toBeVisible();
  await fraction.click();
  await expect.poll(() => coefficient.evaluate((input) => [input.selectionStart, input.selectionEnd])).toEqual([0, 1]);
  await coefficient.press('7');
  await expect(coefficient).toHaveValue('7/2');
});

test('beginner and compact input assistance preference persists across reload', async ({ page }) => {
  await page.goto('/systems');
  const toggle = page.getByRole('button', { name: 'Beginner help' });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.getByRole('button', { name: 'Compact help' })).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Compact help' })).toBeVisible();
});

test('mathematical syntax reference filters generated context and examples', async ({ page }) => {
  await page.goto('/help');
  const search = page.getByRole('searchbox', { name: 'Search symbols, examples, or calculators' });
  await search.fill('lambda');
  await expect(page.getByRole('heading', { name: 'Symbolic expression' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Decimal number' })).toHaveCount(0);
});

test('normalized paste updates controlled matrix, system, and symbolic inputs', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/determinant');
  const matrixCell = page.getByRole('textbox', { name: /row 1, column 1/i }).first();
  await matrixCell.fill('');
  await matrixCell.focus();
  await page.evaluate(async () => navigator.clipboard.writeText('−3'));
  await matrixCell.press('ControlOrMeta+V');
  await expect(matrixCell).toHaveValue('-3');

  await page.goto('/systems');
  const coefficient = page.getByRole('textbox', { name: 'Equation 1, coefficient x1' }).first();
  await coefficient.fill('');
  await coefficient.focus();
  await page.evaluate(async () => navigator.clipboard.writeText('−1/2'));
  await coefficient.press('ControlOrMeta+V');
  await expect(coefficient).toHaveValue('-1/2');

  await page.goto('/symbolic');
  const expression = page.getByRole('textbox', { name: 'Symbolic expression' });
  await expression.fill('');
  await expression.focus();
  await page.evaluate(async () => navigator.clipboard.writeText('λ²'));
  await expression.press('ControlOrMeta+V');
  await expect(expression).toHaveValue('lambda^2');
});

test('calculator explains incompatible dimensions and links to a lesson', async ({ page }) => {
  await page.goto('/operations/multiplication');
  await page.getByRole('button', { name: 'Add col' }).first().click();
  await expect(page.getByRole('status').filter({ hasText: /A is 2×3; B is 2×2.*number of columns in A must equal/i })).toBeVisible();
  await page.getByText('Method requirements and lesson').click();
  await expect(page.getByRole('link', { name: 'Read the related lesson' })).toHaveAttribute('href', '/learn/matrix-multiplication');
});

test('learning examples reach the selected eigen and Cholesky calculators', async ({ page }) => {
  await page.goto('/learn/eigenvalues');
  await page.getByRole('link', { name: 'Try an example in the calculator' }).click();
  await expect(page.getByRole('textbox', { name: /row 1, column 1/i }).first()).toHaveValue('2');
  await expect(page.getByRole('textbox', { name: /row 1, column 2/i }).first()).toHaveValue('0');

  await page.goto('/learn/cholesky-decomposition');
  await page.getByRole('link', { name: 'Try an example in the calculator' }).click();
  await expect(page.getByRole('textbox', { name: /row 1, column 1/i }).first()).toHaveValue('4');
  await expect(page.getByRole('textbox', { name: /row 2, column 2/i }).first()).toHaveValue('3');
  await expect(page.locator('.system-method-description').filter({ hasText: /requires a square, symmetric positive-definite matrix/i })).toBeVisible();
});

test('vector calculator examples load verified projection and vector-space inputs', async ({ page }) => {
  await page.goto('/vectors');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Try verified example' }).click();
  await expect(page.getByRole('combobox', { name: 'OPERATION' })).toHaveValue('vector.projection');
  await expect(page.getByRole('textbox', { name: 'Vector A component 1' })).toHaveValue('2');
  await expect(page.locator('.vector-help')).toBeVisible();
  await page.getByRole('button', { name: /calculate/i }).click();
  const projection = await page.locator('.vector-result-value').evaluate((element) => (element.textContent ?? '').match(/-?\d+(?:\.\d+)?/g)?.map(Number));
  expect(projection).toHaveLength(2);
  expect(projection?.[0]).toBeCloseTo(0.8, 12);
  expect(projection?.[1]).toBeCloseTo(1.6, 12);
  await expect(page.getByRole('link', { name: 'Learn the related concept' })).toHaveAttribute('href', '/learn/projection');
  const operation = page.getByRole('combobox', { name: 'OPERATION' });
  await operation.selectOption('vector.dot');
  await expect(operation).toHaveValue('vector.dot');
  await operation.selectOption('vector.projection');
  await expect(operation).toHaveValue('vector.projection');

  await page.goto('/vector-spaces');
  await page.getByRole('button', { name: 'Try verified example' }).click();
  await page.getByRole('combobox', { name: 'ANALYSIS' }).selectOption('vector-space.coordinates');
  await page.getByRole('button', { name: 'Analyze vector space' }).click();
  await expect(page.getByText(/Coordinates of \(2, 3, 5\) in this basis: \(2, 3\)/)).toBeVisible();
});

test('method examples load prerequisite-specific dimensions and matrices', async ({ page }) => {
  await page.goto('/decomposition/qr');
  await page.getByRole('combobox', { name: 'DECOMPOSITION' }).selectOption('decomposition.qr-householder');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Try verified example' }).click();
  await expect(page.getByRole('textbox', { name: /row 3, column 2/i })).toHaveValue('6');
  await page.getByRole('button', { name: /calculate/i }).click();
  await expect(page.getByRole('heading', { name: 'QR' })).toBeVisible();

  await page.goto('/analysis/null-space');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Try verified example' }).click();
  await expect(page.getByRole('textbox', { name: /row 3, column 2/i })).toHaveValue('6');
  await page.getByRole('button', { name: /calculate/i }).click();
  await expect(page.getByText(/Nullity:/)).toBeVisible();

  await page.goto('/decomposition/svd');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Try verified example' }).click();
  await expect(page.getByRole('textbox', { name: /row 3, column 2/i })).toHaveValue('6');
  await page.getByRole('button', { name: /calculate/i }).click();
  await expect(page.getByRole('heading', { name: 'Singular value decomposition' })).toBeVisible();
});

test('exact system worked example retains fractions and solves to its verified rational vector', async ({ page }) => {
  await page.goto('/systems');
  await expect(page.getByRole('textbox', { name: 'Equation 1, coefficient x1' })).toHaveValue('1');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Load worked example' }).click();
  await page.getByRole('button', { name: 'Solve system' }).click();
  await expect(page.locator('.system-solution-vector code')).toHaveText('x = (2/3, -1/4)');
  await expect(page.getByText('Exact verification passed')).toBeVisible();
});

test('selected vector operation example preserves selection and loads its dimension-specific fixture', async ({ page }) => {
  await page.goto('/vectors');
  const operation = page.getByRole('combobox', { name: 'OPERATION' });
  await operation.selectOption('vector.cross');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Load example for selected operation' }).click();
  await expect(operation).toHaveValue('vector.cross');
  await expect(page.getByText('3D', { exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Vector A component 3' })).toHaveValue('3');
  await page.getByRole('button', { name: /calculate/i }).click();
  await expect(page.locator('.vector-result-value')).toHaveText('(-3, 6, -3)');
  await operation.selectOption('vector.magnitude');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Load example for selected operation' }).click();
  await operation.selectOption('vector.add');
  await expect(page.getByRole('textbox', { name: 'Vector B component 1' })).toBeVisible();
  await page.getByRole('button', { name: /calculate/i }).click();
  await expect(page.locator('.vector-result-value')).toHaveText('(3, 2)');
});
