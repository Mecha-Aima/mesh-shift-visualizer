import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

afterEach(() => {
  cleanup();
});

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;

vi.mock('recharts', async () => {
  const React = await import('react');

  const mockComponent = (testId) => {
    function MockComponent({ children }) {
      return React.createElement('div', { 'data-testid': testId }, children);
    }
    return MockComponent;
  };

  return {
    ResponsiveContainer: mockComponent('recharts-responsive'),
    BarChart: mockComponent('recharts-barchart'),
    CartesianGrid: mockComponent('recharts-grid'),
    XAxis: mockComponent('recharts-xaxis'),
    YAxis: mockComponent('recharts-yaxis'),
    Bar: mockComponent('recharts-bar'),
    Cell: mockComponent('recharts-cell'),
    LabelList: mockComponent('recharts-label-list'),
  };
});
