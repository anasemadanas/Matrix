import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { AlgorithmRegistry } from '../core/algorithms/registry/AlgorithmRegistry';
import { validateMatrix } from '../core/matrix/validators/validateMatrix';
import type { SolutionStep } from '../core/solutions/models/SolutionStep';
import { featureCatalog } from '../shared/constants/features';

describe('application foundation', () => {
  it('renders the dashboard and grouped workspace navigation', async () => {
    render(<RouterProvider router={router} />);
    expect(screen.getByRole('heading', { name: /think clearly/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation' }).querySelectorAll('button')).toHaveLength(9);
  });

  it('navigates to a dedicated feature page', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await user.click(screen.getByRole('button', { name: /matrix calculations/i }));
    await user.click(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Determinant' }));
    expect(screen.getByRole('heading', { name: 'Determinant' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /calculate determinant/i }));
    expect(screen.getByText('-2')).toBeInTheDocument();
  });

  it('dispatches the determinant method selected from its registry', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await act(async () => { await router.navigate('/determinant'); });
    await user.selectOptions(screen.getByLabelText('ALGORITHM'), 'determinant.lu');
    await user.click(screen.getByRole('button', { name: /calculate determinant/i }));
    expect(screen.getByText('Method: LU decomposition')).toBeInTheDocument();
    expect(screen.getByText('-2')).toBeInTheDocument();
  });

  it('runs matrix addition on two editable input matrices', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await act(async () => { await router.navigate('/operations/addition'); });
    await user.click(screen.getByRole('button', { name: /calculate addition/i }));
    expect(screen.getAllByText('6').length).toBeGreaterThan(0);
    expect(screen.getAllByText('12').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Mathematical solution' })).toBeInTheDocument();
  });

  it('opens the vector workspace and runs a vector calculation', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await user.click(screen.getByRole('button', { name: /vector mathematics/i }));
    await user.click(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Vector Operations' }));
    expect(screen.getByRole('heading', { name: /vectors, made tangible/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /calculate/i }));
    expect(screen.getByText('(3, 3, 3)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /vector spaces/i }));
    expect(screen.getByRole('heading', { name: 'Explore structure' })).toBeInTheDocument();
  });

  it('opens the eigenvalue workspace and displays a verified analysis', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await user.click(screen.getByRole('button', { name: /eigen analysis/i }));
    await user.click(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Eigenvalues' }));
    expect(screen.getByRole('heading', { name: /see the directions a matrix keeps/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /calculate spectrum/i }));
    expect(screen.getByRole('heading', { name: /eigenvalues & eigenspaces/i })).toBeInTheDocument();
    expect(screen.getByText(/a = p d p⁻¹ verified/i)).toBeInTheDocument();
  });

  it('rejects ragged and non-finite matrices', () => {
    expect(validateMatrix([[1, 2], [3]])).toMatchObject({ valid: false });
    expect(validateMatrix([[1, Number.NaN]])).toMatchObject({ valid: false });
  });

  it('validates a rectangular matrix', () => {
    expect(validateMatrix([[1, 2, 3], [4, 5, 6]])).toEqual({ valid: true, dimensions: { rows: 2, columns: 3 } });
  });

  it('registers, discovers, and retrieves algorithms by operation', () => {
    const registry = new AlgorithmRegistry<{ descriptor: { id: string; operation: 'determinant' } }>();
    const algorithm = { descriptor: { id: 'determinant.laplace', operation: 'determinant' as const } };
    registry.register(algorithm);
    expect(registry.get(algorithm.descriptor.id)).toBe(algorithm);
    expect(registry.forOperation('determinant')).toEqual([algorithm]);
    expect(() => registry.register(algorithm)).toThrow(/already registered/);
  });

  it('supports solution step snapshots and notation', () => {
    const step: SolutionStep = { number: 1, operation: 'Swap rows', explanation: 'Move the pivot into position.', before: [[0, 1]], after: [[1, 0]], notation: 'R₁ ↔ R₂' };
    expect(step.after).toEqual([[1, 0]]);
    expect(step.notation).toBe('R₁ ↔ R₂');
  });

  it('resolves each catalog route to a feature page', async () => {
    render(<RouterProvider router={router} />);
    for (const feature of featureCatalog.slice(1)) {
      await act(async () => { await router.navigate(feature.path); });
      expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 }), feature.path).toBeInTheDocument();
      expect(screen.getByRole('main').textContent).not.toMatch(/coming in a future phase/i);
    }
  });

  it('lets users grow the matrix editor beyond ten rows', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await act(async () => { await router.navigate('/operations/addition'); });
    const editors = screen.getAllByText('2 × 2');
    expect(editors).toHaveLength(2);
    const addRows = screen.getAllByRole('button', { name: 'Add row' })[0]!;
    for (let index = 0; index < 10; index += 1) await user.click(addRows);
    expect(screen.getAllByText('12 × 2')[0]).toBeInTheDocument();
  });

  it('searches lessons, reveals practice answers, and loads an example into its calculator', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await act(async () => { await router.navigate('/learn'); });
    const search = screen.getByRole('textbox', { name: 'Search lessons' });
    await user.type(search, 'dot product');
    expect(screen.getByRole('link', { name: /dot product/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /cholesky decomposition/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /dot product/i }));
    await user.click(screen.getByText('Show answer'));
    expect(screen.getByText(/their dot product is 1·2/i)).toBeVisible();
    await user.click(screen.getByRole('link', { name: /try an example in the calculator/i }));
    expect(screen.getByRole('heading', { name: 'Vectors, made tangible.' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'OPERATION' })).toHaveValue('vector.dot');
    expect(screen.getByRole('textbox', { name: 'Vector A component 1' })).toHaveValue('2');
  });

  it('solves and verifies exact linear systems with a parametric family for free variables', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await act(async () => { await router.navigate('/systems'); });
    await screen.findByRole('heading', { name: 'Systems of linear equations' });
    await user.click(screen.getByRole('button', { name: 'Structured equations' }));
    expect(screen.getByRole('textbox', { name: 'Equation 1, coefficient x1' })).toHaveValue('1');
    await user.click(screen.getByRole('button', { name: 'Augmented [A | b]' }));
    await user.click(screen.getByRole('button', { name: 'Solve system' }));
    expect(screen.getByRole('heading', { name: 'Unique solution' })).toBeInTheDocument();
    expect(screen.getByText('Exact verification passed')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('SOLUTION METHOD'), 'cramer');
    await user.click(screen.getByRole('button', { name: 'Solve system' }));
    expect(screen.getByText(/det\(Aᵢ\)\/det\(A\)/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('SOLUTION METHOD'), 'gauss-jordan');
    await user.clear(screen.getByRole('textbox', { name: 'Equation 1, coefficient x1' }));
    await user.type(screen.getByRole('textbox', { name: 'Equation 1, coefficient x1' }), '1');
    await user.clear(screen.getByRole('textbox', { name: 'Equation 1, coefficient x2' }));
    await user.type(screen.getByRole('textbox', { name: 'Equation 1, coefficient x2' }), '2');
    await user.clear(screen.getByRole('textbox', { name: 'Equation 2, coefficient x1' }));
    await user.type(screen.getByRole('textbox', { name: 'Equation 2, coefficient x1' }), '2');
    await user.clear(screen.getByRole('textbox', { name: 'Equation 2, coefficient x2' }));
    await user.type(screen.getByRole('textbox', { name: 'Equation 2, coefficient x2' }), '4');
    await user.clear(screen.getByRole('textbox', { name: 'Equation 1, constant' }));
    await user.type(screen.getByRole('textbox', { name: 'Equation 1, constant' }), '3');
    await user.clear(screen.getByRole('textbox', { name: 'Equation 2, constant' }));
    await user.type(screen.getByRole('textbox', { name: 'Equation 2, constant' }), '6');
    await user.click(screen.getByRole('button', { name: 'Solve system' }));
    expect(screen.getByRole('heading', { name: 'Infinitely many solutions' })).toBeInTheDocument();
    expect(screen.getByText(/x = xₚ \+ t1\(-2, 1\)/)).toBeInTheDocument();
    await user.clear(screen.getByRole('textbox', { name: 'Equation 2, constant' }));
    await user.type(screen.getByRole('textbox', { name: 'Equation 2, constant' }), '7');
    await user.click(screen.getByRole('button', { name: 'Solve system' }));
    expect(screen.getByRole('heading', { name: 'No solution' })).toBeInTheDocument();
    expect(screen.getByText(/Reduced row R2 gives 0 = 1/)).toBeInTheDocument();
  });

  it('keeps Decimal mode approximate and verifies with a scale-aware tolerance', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await act(async () => { await router.navigate('/systems'); });
    await screen.findByRole('heading', { name: 'Systems of linear equations' });
    await user.selectOptions(screen.getByLabelText('ARITHMETIC MODE'), 'decimal');
    await user.click(screen.getByRole('button', { name: 'Solve system' }));
    expect(screen.getByText(/Verified within tolerance/)).toBeInTheDocument();
    expect(screen.getByText('Decimal approximations')).toBeInTheDocument();
  });

  it('uses exact arithmetic in Auto mode for rational-capable system methods', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await act(async () => { await router.navigate('/systems'); });
    await screen.findByRole('heading', { name: 'Systems of linear equations' });
    await user.selectOptions(screen.getByLabelText('ARITHMETIC MODE'), 'auto');
    await user.click(screen.getByRole('button', { name: 'Solve system' }));
    expect(screen.getByText('Exact verification passed')).toBeInTheDocument();
    expect(screen.getByText(/Auto mode uses exact rational arithmetic/)).toBeInTheDocument();
  });
});
