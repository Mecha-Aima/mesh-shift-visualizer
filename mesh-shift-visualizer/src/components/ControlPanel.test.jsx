import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ControlPanel from './ControlPanel';

describe('ControlPanel', () => {
  it('shows p perfect square validation and blocks submit', async () => {
    const user = userEvent.setup();
    const onParamsChange = vi.fn();

    render(<ControlPanel initialP={16} initialQ={5} onParamsChange={onParamsChange} />);

    await user.clear(screen.getByLabelText('Nodes (p)'));
    await user.type(screen.getByLabelText('Nodes (p)'), '10');
    await user.clear(screen.getByLabelText('Shift (q)'));
    await user.type(screen.getByLabelText('Shift (q)'), '3');
    await user.click(screen.getByRole('button', { name: 'Run Shift' }));

    expect(screen.getByText('p must be a perfect square.')).toBeInTheDocument();
    expect(onParamsChange).not.toHaveBeenCalled();
  });

  it('shows q range validation and blocks submit', async () => {
    const user = userEvent.setup();
    const onParamsChange = vi.fn();

    render(<ControlPanel initialP={16} initialQ={5} onParamsChange={onParamsChange} />);

    await user.clear(screen.getByLabelText('Nodes (p)'));
    await user.type(screen.getByLabelText('Nodes (p)'), '4');
    await user.clear(screen.getByLabelText('Shift (q)'));
    await user.type(screen.getByLabelText('Shift (q)'), '4');
    await user.click(screen.getByRole('button', { name: 'Run Shift' }));

    expect(screen.getByText('q must be between 1 and 3.')).toBeInTheDocument();
    expect(onParamsChange).not.toHaveBeenCalled();
  });

  it('submits valid values as numbers', async () => {
    const user = userEvent.setup();
    const onParamsChange = vi.fn();

    render(<ControlPanel initialP={16} initialQ={5} onParamsChange={onParamsChange} />);

    await user.clear(screen.getByLabelText('Nodes (p)'));
    await user.type(screen.getByLabelText('Nodes (p)'), '25');
    await user.clear(screen.getByLabelText('Shift (q)'));
    await user.type(screen.getByLabelText('Shift (q)'), '7');
    await user.click(screen.getByRole('button', { name: 'Run Shift' }));

    expect(onParamsChange).toHaveBeenCalledTimes(1);
    expect(onParamsChange).toHaveBeenCalledWith(25, 7);
  });
});
