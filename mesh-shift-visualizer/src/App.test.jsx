import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App integration', () => {
  it('renders default values and initial mesh phase', () => {
    render(<App />);

    expect(screen.getByText('p = 16, q = 5')).toBeInTheDocument();
    expect(screen.getByText('Initial State')).toBeInTheDocument();
  });

  it('resets phase to initial when valid params are submitted', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Stage 2' }));
    expect(screen.getByText('After Stage 2 - Column Shift (cs=1)')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Nodes (p)'));
    await user.type(screen.getByLabelText('Nodes (p)'), '25');
    await user.clear(screen.getByLabelText('Shift (q)'));
    await user.type(screen.getByLabelText('Shift (q)'), '7');
    await user.click(screen.getByRole('button', { name: 'Run Shift' }));

    expect(screen.getByText('p = 25, q = 7')).toBeInTheDocument();
    expect(screen.getByText('Initial State')).toBeInTheDocument();
  });

  it('does not apply invalid params', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Stage 2' }));
    await user.clear(screen.getByLabelText('Nodes (p)'));
    await user.type(screen.getByLabelText('Nodes (p)'), '10');
    await user.click(screen.getByRole('button', { name: 'Run Shift' }));

    expect(screen.getByText('p must be a perfect square.')).toBeInTheDocument();
    expect(screen.getByText('After Stage 2 - Column Shift (cs=1)')).toBeInTheDocument();
    expect(screen.getByText('p = 16, q = 5')).toBeInTheDocument();
  });

  it('animates through phases in order', async () => {
    vi.useFakeTimers();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Animate' }));
    expect(screen.getByRole('button', { name: 'Animating...' })).toBeDisabled();

    await act(async () => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByText('After Stage 1 - Row Shift (rs=1)')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByText('After Stage 2 - Column Shift (cs=1)')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByRole('button', { name: 'Animate' })).toBeEnabled();

    vi.useRealTimers();
  });
});
