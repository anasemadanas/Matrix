import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SolutionViewer } from './SolutionViewer';

describe('SolutionViewer', () => {
  it('navigates individual steps and toggles the complete step list', async () => {
    const user = userEvent.setup();
    render(<SolutionViewer title="Example solution" solution={{ steps: [
      { number: 1, operation: 'First operation', explanation: 'First explanation.', notation: 'R1' },
      { number: 2, operation: 'Second operation', explanation: 'Second explanation.', notation: 'R2' },
    ] }} />);
    expect(screen.getByText('First operation')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByText('Second operation')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Last step' }));
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show all steps' }));
    expect(screen.getByText('First operation')).toBeInTheDocument();
    expect(screen.getByText('Second operation')).toBeInTheDocument();
  });
});
