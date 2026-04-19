import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ComplexityPanel from './ComplexityPanel';

describe('ComplexityPanel', () => {
  it('renders formula values for p=16 q=5', () => {
    render(<ComplexityPanel p={16} q={5} />);

    expect(screen.getByText('rs = q mod sqrt(p) = 1')).toBeInTheDocument();
    expect(screen.getByText('cs = floor(q / sqrt(p)) = 1')).toBeInTheDocument();
    expect(screen.getByText('mesh steps = rs + cs = 2')).toBeInTheDocument();
    expect(screen.getByText('ring steps = min(q, p - q) = 5')).toBeInTheDocument();
    expect(screen.getByText('Mesh saves 3 steps over ring.')).toBeInTheDocument();
  });

  it('renders chart scaffold elements', () => {
    render(<ComplexityPanel p={25} q={7} />);

    expect(screen.getByTestId('recharts-responsive')).toBeInTheDocument();
    expect(screen.getByTestId('recharts-barchart')).toBeInTheDocument();
    expect(screen.getByTestId('recharts-bar')).toBeInTheDocument();
  });
});
