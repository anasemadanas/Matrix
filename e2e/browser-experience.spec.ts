import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const routes = [
  '/', '/operations/addition', '/operations/subtraction', '/operations/multiplication', '/operations/transpose', '/operations/properties',
  '/row-reduction/ref', '/row-reduction/rref', '/row-reduction/gaussian-elimination', '/row-reduction/gauss-jordan',
  '/determinant', '/inverse', '/analysis/rank', '/vectors', '/vector-spaces', '/linear-independence',
  '/eigenvalues', '/eigenvectors', '/diagonalization', '/decomposition/lu', '/decomposition/qr', '/decomposition/cholesky', '/decomposition/svd',
  '/analysis/null-space', '/analysis/column-space', '/analysis/row-space', '/analysis/norms', '/learn', '/learn/dot-product', '/systems', '/symbolic', '/visualizations', '/workspace', '/history', '/saved-matrices',
];

test('solution export creates sample files and opens a printable A4 view', async ({ page }) => {
  await page.goto('/operations/addition');
  await page.getByRole('button', { name: /calculate/i }).click();
  await page.locator('.export-actions summary').click();
  const target = 'artifacts/phase16'; mkdirSync(target, { recursive: true });
  for (const format of ['md', 'txt', 'tex', 'json', 'csv', 'png'] as const) {
    await page.getByLabel('Format').selectOption(format);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: `Download ${format.toUpperCase()}` }).click();
    const file = await download; expect(file.suggestedFilename()).toMatch(new RegExp(`\\.${format === 'md' ? 'md' : format}$`));
    await file.saveAs(`${target}/sample.${format}`);
  }
  await page.getByLabel('Format').selectOption('pdf');
  await page.getByLabel('Paper').selectOption('A4');
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Print / Save PDF' }).click();
  const popup = await popupPromise; await popup.waitForLoadState();
  await expect(popup.locator('body')).toContainText('Matrix Calculator');
  await expect(popup.locator('footer')).toHaveText('Page 1 of 1');
  writeFileSync(`${target}/sample.pdf`, await popup.pdf({ format: 'A4', printBackground: true }));
  await popup.close(); await page.getByLabel('Paper').selectOption('Letter'); await page.getByLabel('Orientation').selectOption('landscape');
  const landscapePopupPromise = page.waitForEvent('popup'); await page.getByRole('button', { name: 'Print / Save PDF' }).click();
  const landscapePopup = await landscapePopupPromise; await landscapePopup.waitForLoadState();
  writeFileSync(`${target}/sample-letter-landscape.pdf`, await landscapePopup.pdf({ format: 'Letter', landscape: true, printBackground: true }));
  await landscapePopup.close(); await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/operations/addition');
  await page.getByRole('button', { name: /calculate/i }).click(); await page.locator('.export-actions summary').press('Enter');
  await expect(page.getByLabel('Format')).toBeVisible(); await expect(page.getByRole('button', { name: 'Download MD' })).toBeVisible();
});

test('visualization export rasterizes the active SVG plot to PNG', async ({ page }) => {
  await page.goto('/visualizations');
  await page.locator('.export-actions summary').click();
  await page.getByLabel('Format').selectOption('png');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const file = await download; const path = 'artifacts/phase16/visualization.png'; await file.saveAs(path);
  expect(readFileSync(path).subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  await page.getByLabel('Format').selectOption('pdf'); const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Print / Save PDF' }).click(); const popup = await popupPromise; await popup.waitForLoadState();
  await expect(popup.locator('svg')).toHaveCount(1); writeFileSync('artifacts/phase16/visualization.pdf', await popup.pdf({ format: 'A4', printBackground: true }));
});

test('exact system CSV export retains fraction strings', async ({ page }) => {
  await page.goto('/systems');
  await page.getByLabel('Equation 1, constant').fill('1');
  await page.getByLabel('Equation 2, constant').fill('0');
  await page.getByRole('button', { name: 'Solve system' }).click();
  await page.locator('.export-actions summary').click();
  await page.locator('.export-actions').getByLabel('Format').selectOption('csv');
  await page.locator('.export-actions').getByLabel('CSV data').selectOption('result');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const file = await download; const path = 'artifacts/phase16/exact-system.csv'; await file.saveAs(path);
  expect(readFileSync(path, 'utf8')).toBe('"1/3"\r\n"2/3"');
});

for (const route of routes) {
  test(`route renders without browser errors: ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(route);
    await expect(page.locator('main h1').first()).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('determinant method selection calculates and solution steps navigate', async ({ page }) => {
  await page.goto('/determinant');
  await page.getByLabel('ALGORITHM').selectOption('determinant.lu');
  await page.getByRole('button', { name: 'Calculate determinant' }).click();
  await expect(page.locator('.calculation-scalar')).toHaveText('-2');
  await expect(page.getByText('Step 1 of', { exact: false })).toBeVisible();
  const next = page.getByRole('button', { name: 'Next step' });
  await expect(next).toBeEnabled();
  await next.click();
  await expect(page.getByText('Step 2 of', { exact: false })).toBeVisible();
});

test('matrix editing, keyboard movement, validation, reset and clipboard copy work', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/operations/addition');
  await page.getByRole('button', { name: 'Calculate addition' }).click();
  await page.getByRole('button', { name: 'Copy Result matrix' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('\t');
  const first = page.getByRole('textbox', { name: 'MATRIX A, row 1, column 1' });
  await first.fill('9');
  await first.press('ArrowRight');
  await expect(page.getByRole('textbox', { name: 'MATRIX A, row 1, column 2' })).toBeFocused();
  await page.getByRole('button', { name: 'Add row' }).first().click();
  await expect(page.getByText('3 × 2').first()).toBeVisible();
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTitle('Reset to 3 by 3').first().click();
  await expect(page.getByText('3 × 3').first()).toBeVisible();
  await page.getByRole('textbox', { name: 'MATRIX A, row 1, column 1' }).fill('invalid');
  await expect(page.getByRole('alert').first()).toContainText('not a finite decimal');
  await page.getByRole('textbox', { name: 'MATRIX A, row 1, column 1' }).fill('1');
});

test('vector input and calculation render a result', async ({ page }) => {
  await page.goto('/vectors');
  await page.getByRole('button', { name: /Calculate/ }).click();
  await expect(page.locator('.vector-result-value')).toHaveText('(3, 3, 3)');
});

test('interactive visualization controls, 2D geometry, and calculator handoff work on desktop and mobile', async ({ page }) => {
  await page.goto('/determinant');
  await page.getByRole('textbox', { name: 'MATRIX A, row 1, column 1' }).fill('0');
  await page.getByRole('textbox', { name: 'MATRIX A, row 1, column 2' }).fill('-1');
  await page.getByRole('textbox', { name: 'MATRIX A, row 2, column 1' }).fill('1');
  await page.getByRole('textbox', { name: 'MATRIX A, row 2, column 2' }).fill('0');
  await page.getByRole('link', { name: 'Visualize this 2×2 matrix' }).click();
  await expect(page).toHaveURL(/visualizations$/);
  await expect(page.getByRole('button', { name: 'Determinant geometry' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/det\(A\) = 1/)).toBeVisible();
  mkdirSync('artifacts/screenshots', { recursive: true });
  await page.screenshot({ path: 'artifacts/screenshots/visualizations-determinant-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Linear transformation' }).click();
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('.visualization-controls output')).toHaveText('0%');
  await page.getByRole('button', { name: 'Eigenvectors' }).click();
  await expect(page.getByText(/No real eigenvector directions are shown/)).toBeVisible();
  await page.getByRole('button', { name: 'SVD in 2D' }).click();
  await page.getByRole('slider', { name: 'Rank approximation' }).fill('1');
  await expect(page.locator('.visualization-controls output')).toHaveText('1');
  await page.getByRole('button', { name: 'QR decomposition' }).click();
  await expect(page.getByText(/Householder QR verified/)).toBeVisible();
  await page.getByRole('button', { name: 'Linear systems' }).click();
  await expect(page.getByText('Classification from the linear-system solver: Unique solution.')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Lines representing the two equations' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/visualizations');
  await expect(page.locator('main h1')).toBeVisible();
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
  mkdirSync('artifacts/screenshots', { recursive: true });
  await page.screenshot({ path: 'artifacts/screenshots/visualizations-mobile.png', fullPage: true });
});

test('2D vector calculator inputs transfer into their visualization', async ({ page }) => {
  await page.goto('/vectors');
  await page.getByRole('button', { name: 'Decrease vector dimension' }).click();
  await expect(page.getByText('2D')).toBeVisible();
  await page.getByRole('combobox', { name: 'OPERATION' }).selectOption('vector.projection');
  await page.getByRole('textbox', { name: 'Vector A component 1' }).fill('3');
  await page.getByRole('textbox', { name: 'Vector A component 2' }).fill('4');
  await page.getByRole('textbox', { name: 'Vector B component 1' }).fill('1');
  await page.getByRole('textbox', { name: 'Vector B component 2' }).fill('0');
  await page.getByRole('link', { name: 'Visualize these vectors' }).click();
  await expect(page).toHaveURL(/visualizations$/);
  await expect(page.getByRole('combobox', { name: 'Operation' })).toHaveValue('vector.projection');
  await expect(page.getByRole('textbox', { name: 'Vector u (x, y)' })).toHaveValue('3, 4');
  await expect(page.getByText('Result = (3, 0)', { exact: true }).first()).toBeVisible();
});

test('two-variable systems hand off their current equations as approximate plot coordinates', async ({ page }) => {
  await page.goto('/systems');
  await page.getByRole('textbox', { name: 'Equation 1, coefficient x1' }).fill('1/2');
  await page.getByRole('textbox', { name: 'Equation 1, coefficient x2' }).fill('1');
  await page.getByRole('textbox', { name: 'Equation 1, constant' }).fill('3/2');
  await page.getByRole('link', { name: 'Visualize these equations (approximate plot)' }).click();
  await expect(page).toHaveURL(/visualizations$/);
  await expect(page.getByRole('button', { name: 'Linear systems' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('textbox', { name: 'Equations: each row is a,b,c for ax + by = c' })).toHaveValue(/0\.5, 1, 1\.5/);
  await expect(page.getByText(/Classification from the linear-system solver/)).toBeVisible();
});

test('projection lesson opens its matching interactive demonstration', async ({ page }) => {
  await page.goto('/learn/projection');
  await page.getByRole('link', { name: 'Explore this idea visually' }).click();
  await expect(page).toHaveURL(/visualizations$/);
  await expect(page.getByRole('combobox', { name: 'Operation' })).toHaveValue('vector.projection');
  await expect(page.getByRole('textbox', { name: 'Vector u (x, y)' })).toHaveValue('2, 1');
});

test('span lesson opens the 2D basis and span diagram', async ({ page }) => {
  await page.goto('/learn/span');
  await page.getByRole('link', { name: 'Explore this idea visually' }).click();
  await expect(page.getByRole('button', { name: 'Span and basis' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Span dimension = 2')).toBeVisible();
  await expect(page.getByText(/filled parallelogram is a finite window into that plane/).first()).toBeVisible();
});

test('learning search, practice reveal, and calculator example handoff work', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('textbox', { name: 'Search lessons' }).fill('dot product');
  await page.getByRole('link', { name: /dot product/i }).click();
  await expect(page.getByRole('heading', { name: 'Dot Product' })).toBeVisible();
  await page.getByText('Show answer').click();
  await expect(page.getByText(/their dot product is 1·2/i)).toBeVisible();
  await page.getByRole('link', { name: 'Try an example in the calculator' }).click();
  await expect(page).toHaveURL(/\/vectors$/);
  await expect(page.getByRole('combobox', { name: 'OPERATION' })).toHaveValue('vector.dot');
  await expect(page.getByRole('textbox', { name: 'Vector B component 2' })).toHaveValue('2');
});

test('exact system solver accepts fractions, verifies Cramer results, and fits mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/systems');
  const firstCoefficient = page.getByRole('textbox', { name: 'Equation 1, coefficient x1' });
  await firstCoefficient.fill('2/2');
  await page.getByRole('button', { name: 'Solve system' }).click();
  await expect(page.getByRole('heading', { name: 'Unique solution' })).toBeVisible();
  await expect(page.getByText('Exact verification passed')).toBeVisible();
  await page.getByRole('combobox', { name: 'SOLUTION METHOD' }).selectOption('cramer');
  await page.getByRole('button', { name: 'Solve system' }).click();
  await expect(page.getByText(/det\(Aᵢ\)\/det\(A\)/i)).toBeVisible();
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
  mkdirSync('artifacts/screenshots', { recursive: true });
  await page.screenshot({ path: 'artifacts/screenshots/light-systems-mobile.png', fullPage: true });
});

test('theme toggles and persists across a route change', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/determinant');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('initial load and sidebar route transition complete in Chromium', async ({ page }) => {
  await page.goto('/');
  const initialLoadMs = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    return navigation.loadEventEnd - navigation.startTime;
  });
  expect(initialLoadMs).toBeGreaterThan(0);
  expect(initialLoadMs).toBeLessThan(10_000);
  await page.getByRole('button', { name: 'Basic Matrix Operations' }).click();
  const started = performance.now();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Addition' }).click();
  await expect(page).toHaveURL(/operations\/addition$/);
  await expect(page.locator('main h1')).toHaveText('Addition');
  console.log(`Initial document load: ${initialLoadMs.toFixed(1)} ms; sidebar route transition: ${(performance.now() - started).toFixed(1)} ms`);
});

test('dashboard and calculator have no serious accessibility violations in both themes', async ({ page }) => {
  for (const route of ['/', '/operations/addition']) {
    await page.goto(route);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((selectedTheme) => { document.documentElement.dataset.theme = selectedTheme; }, theme);
      await page.waitForTimeout(250);
      const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(audit.violations.map(({ id, impact, description, nodes }) => ({ id, impact, description, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    }
  }
});

test('mobile navigation opens and closes, and calculator content stays within viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/operations/multiplication');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await page.getByRole('button', { name: 'Close navigation' }).first().click();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
  const sizes = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
  expect(sizes.page).toBeLessThanOrEqual(sizes.viewport);
  await expect(page.locator('.matrix-grid-scroll').first()).toBeVisible();
});

test('learning center stays usable at desktop, tablet, mobile, and 200 percent equivalent widths', async ({ page }) => {
  for (const width of [1440, 768, 640, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/learn');
    await expect(page.getByRole('heading', { name: 'Learn linear algebra' })).toBeVisible();
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
    expect(dimensions.page, `page overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test('wide matrices scroll inside the editor on mobile without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/operations/transpose');
  for (let column = 0; column < 12; column += 1) await page.getByRole('button', { name: 'Add Col' }).click();
  const measurements = await page.locator('.matrix-grid-scroll').evaluate((element) => ({ client: element.clientWidth, scroll: element.scrollWidth }));
  const pageWidth = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(measurements.scroll).toBeGreaterThan(measurements.client);
  expect(pageWidth.scroll).toBeLessThanOrEqual(pageWidth.viewport);
});

test('a dense 10 by 10 SVD finishes in the browser and renders verification', async ({ page }) => {
  await page.goto('/decomposition/svd');
  for (let dimension = 2; dimension < 10; dimension += 1) {
    await page.getByRole('button', { name: 'Add row' }).click();
    await page.getByRole('button', { name: 'Add Col' }).click();
  }
  for (let row = 1; row <= 10; row += 1) {
    for (let column = 1; column <= 10; column += 1) {
      await page.getByRole('textbox', { name: `MATRIX INPUT, row ${row}, column ${column}`, exact: true }).fill(String(Math.sin(row * column + row / 3)));
    }
  }
  await page.evaluate(() => {
    const target = window as Window & { __phase18LongTasks?: number[]; __phase18Observer?: PerformanceObserver };
    target.__phase18LongTasks = [];
    if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
      target.__phase18Observer = new PerformanceObserver((list) => { for (const entry of list.getEntries()) target.__phase18LongTasks?.push(entry.duration); });
      target.__phase18Observer.observe({ type: 'longtask' });
    }
  });
  const started = performance.now();
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.getByText('Verified', { exact: true })).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(100);
  const metrics = await page.evaluate(() => { const target = window as Window & { __phase18LongTasks?: number[]; __phase18Observer?: PerformanceObserver }; target.__phase18Observer?.disconnect(); const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory; return { longTasks: target.__phase18LongTasks ?? [], usedHeapBytes: memory?.usedJSHeapSize }; });
  console.log(`Dense 10x10 SVD UI total: ${(performance.now() - started).toFixed(1)} ms; observed main-thread long tasks: ${metrics.longTasks.map((value) => value.toFixed(1)).join(', ') || 'none'}; heap snapshot: ${metrics.usedHeapBytes ?? 'unavailable'}`);
});

const screenshotPages = ['/', '/operations/addition', '/determinant', '/vectors', '/eigenvalues', '/decomposition/svd', '/analysis/null-space', '/learn', '/learn/dot-product', '/systems'];
for (const theme of ['light', 'dark'] as const) {
  for (const route of screenshotPages) {
    test(`capture ${theme} visual: ${route}`, async ({ page }) => {
      mkdirSync('artifacts/screenshots', { recursive: true });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      if (route.startsWith('/learn')) await expect(page.locator('.learn-page')).toBeVisible();
      if (route === '/systems') { await expect(page.locator('.systems-page')).toBeVisible(); await page.getByRole('button', { name: 'Solve system' }).click(); await expect(page.getByText('Exact verification passed')).toBeVisible(); }
      await page.evaluate((selectedTheme) => { document.documentElement.dataset.theme = selectedTheme; localStorage.setItem('matrix-theme', selectedTheme); }, theme);
      await page.screenshot({ path: `artifacts/screenshots/${theme}-${route === '/' ? 'dashboard' : route.slice(1).replaceAll('/', '-')}.png`, fullPage: true });
    });
  }
  test(`capture ${theme} determinant result and worked solution`, async ({ page }) => {
    mkdirSync('artifacts/screenshots', { recursive: true });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/determinant');
    await page.getByRole('button', { name: 'Calculate determinant' }).click();
    await expect(page.locator('.calculation-scalar')).toHaveText('-2');
    await page.evaluate((selectedTheme) => { document.documentElement.dataset.theme = selectedTheme; localStorage.setItem('matrix-theme', selectedTheme); }, theme);
    await page.screenshot({ path: `artifacts/screenshots/${theme}-determinant-result.png`, fullPage: true });
  });
}

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
  test(`addition calculator fits at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/operations/addition');
    const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
    expect(widths.page).toBeLessThanOrEqual(widths.viewport);
  });
}
