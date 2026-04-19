import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MeshGrid from './MeshGrid';

function getDataValues(container) {
  return Array.from(container.querySelectorAll('.mesh-cell .node-data')).map((el) =>
    Number(el.textContent),
  );
}

describe('MeshGrid', () => {
  it('renders initial state for phase=initial', () => {
    const { container, getByText } = render(<MeshGrid p={16} q={5} phase="initial" />);
    expect(getByText('Initial State')).toBeInTheDocument();
    expect(getDataValues(container)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);
  });

  it('renders stage1 values and row arrows', () => {
    const { container, getByText } = render(<MeshGrid p={16} q={5} phase="stage1" />);

    expect(getByText('After Stage 1 - Row Shift (rs=1)')).toBeInTheDocument();
    expect(screen.getAllByTestId('row-shift-indicator')).toHaveLength(4);
    expect(getDataValues(container)).toEqual([
      3, 0, 1, 2, 7, 4, 5, 6, 11, 8, 9, 10, 15, 12, 13, 14,
    ]);
  });

  it('renders stage2 values and column arrows', () => {
    const { container, getByText } = render(<MeshGrid p={16} q={5} phase="stage2" />);

    expect(getByText('After Stage 2 - Column Shift (cs=1)')).toBeInTheDocument();
    expect(screen.getAllByTestId('col-shift-indicator')).toHaveLength(4);
    expect(getDataValues(container)).toEqual([
      15, 12, 13, 14, 3, 0, 1, 2, 7, 4, 5, 6, 11, 8, 9, 10,
    ]);
  });

  it('marks changed cells and clears highlight after timeout', async () => {
    const { container, rerender } = render(<MeshGrid p={16} q={5} phase="initial" />);

    rerender(<MeshGrid p={16} q={5} phase="stage1" />);

    await waitFor(() => {
      expect(container.querySelectorAll('.mesh-cell.changed').length).toBeGreaterThan(0);
    });

    await new Promise((resolve) => {
      setTimeout(resolve, 550);
    });

    await waitFor(() => {
      expect(container.querySelectorAll('.mesh-cell.changed')).toHaveLength(0);
    });
  });
});
