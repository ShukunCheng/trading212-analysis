import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { DataProvider } from '../../data/DataProvider';
import { ThemeProvider } from '../../ui/theme/ThemeProvider';
import { Overview } from './Overview';
import { Search } from './Search';
import { Settings } from './Settings';
import { StockDetail } from './StockDetail';

function renderAt(path: string, element: ReactNode) {
  return render(
    <ThemeProvider>
      <DataProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/stock/:ticker" element={element} />
            <Route path="*" element={element} />
          </Routes>
        </MemoryRouter>
      </DataProvider>
    </ThemeProvider>,
  );
}

describe('desktop pages render without crashing', () => {
  it('Overview shows the holdings table and allocation', () => {
    renderAt('/', <Overview />);
    expect(screen.getByText('Holdings')).toBeInTheDocument();
    expect(screen.getByText('Allocation')).toBeInTheDocument();
  });

  it('Search shows the market search', () => {
    renderAt('/search', <Search />);
    expect(screen.getByText('Search the market')).toBeInTheDocument();
  });

  it('Settings shows the appearance section', () => {
    renderAt('/settings', <Settings />);
    expect(screen.getByText('Appearance')).toBeInTheDocument();
  });

  it('StockDetail renders an instrument with the order ticket', () => {
    renderAt('/stock/NVDA', <StockDetail />);
    expect(screen.getByText('Key statistics')).toBeInTheDocument();
    expect(screen.getByText('Trade NVDA')).toBeInTheDocument();
  });
});
