import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { AlgorithmRegistry } from '../core/algorithms/registry/AlgorithmRegistry';
import { validateMatrix } from '../core/matrix/validators/validateMatrix';
import type { SolutionStep } from '../core/solutions/models/SolutionStep';

describe('application foundation', () => {
  it('renders the dashboard and all workspace navigation', async () => {
    render(<RouterProvider router={router} />);
    expect(screen.getByRole('heading', { name: /think clearly/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation' }).querySelectorAll('a')).toHaveLength(9);
  });

  it('navigates to a dedicated feature page', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await user.click(screen.getAllByRole('link', { name: /determinant/i })[0]!);
    expect(screen.getByRole('heading', { name: 'Determinant' })).toBeInTheDocument();
    expect(screen.getByText(/foundation in progress/i)).toBeInTheDocument();
  });

  it('opens the vector workspace and runs a vector calculation', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await user.click(screen.getAllByRole('link', { name: /vector operations/i })[0]!);
    expect(screen.getByRole('heading', { name: /vectors, made tangible/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /calculate/i }));
    expect(screen.getByText('(3, 3, 3)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /vector spaces/i }));
    expect(screen.getByRole('heading', { name: 'Explore structure' })).toBeInTheDocument();
  });

  it('opens the eigenvalue workspace and displays a verified analysis', async () => {
    const user = userEvent.setup();
    render(<RouterProvider router={router} />);
    await user.click(screen.getAllByRole('link', { name: /eigenvalues/i })[0]!);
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
});
