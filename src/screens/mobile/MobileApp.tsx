import { Navigate, Route, Routes } from 'react-router-dom';
import { Connect } from '../connect/Connect';
import { MobileShell } from './MobileShell';
import { Overview } from './Overview';
import { Search } from './Search';
import { Settings } from './Settings';
import { StockDetail } from './StockDetail';

// Phone App layout (narrow viewports): a centered phone column with a bottom tab
// bar. Stock detail is a full-screen route outside the tabbed shell.
export function MobileApp() {
  return (
    <div className="app-shell">
      <div className="phone">
        <Routes>
          <Route element={<MobileShell />}>
            <Route index element={<Overview />} />
            <Route path="search" element={<Search />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="connect" element={<Connect />} />
          <Route path="stock/:ticker" element={<StockDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
