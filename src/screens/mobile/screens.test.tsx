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

describe('mobile screens render without crashing', () => {
  it('Overview shows the portfolio hero and positions', () => {
    renderAt('/', <Overview />);
    expect(screen.getByText('Total portfolio value')).toBeInTheDocument();
    expect(screen.getByText('Positions')).toBeInTheDocument();
  });

  it('Search shows the search field', () => {
    renderAt('/search', <Search />);
    expect(screen.getByPlaceholderText('Ticker or company…')).toBeInTheDocument();
  });

  it('Settings shows appearance controls', () => {
    renderAt('/settings', <Settings />);
    expect(screen.getByText('Dark mode')).toBeInTheDocument();
  });

  it('StockDetail renders an instrument with its position', () => {
    renderAt('/stock/AAPL', <StockDetail />);
    expect(screen.getByText('NASDAQ')).toBeInTheDocument();
    expect(screen.getByText('Your position')).toBeInTheDocument();
  });
});
