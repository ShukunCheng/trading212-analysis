import { Navigate, Route, Routes } from 'react-router-dom';
import { Connect } from '../connect/Connect';
import { DesktopShell } from './DesktopShell';
import { Overview } from './Overview';
import { Search } from './Search';
import { Settings } from './Settings';
import { StockDetail } from './StockDetail';

// Desktop "Product" layout (wide viewports): top nav + sidebar, with stock detail
// rendered inside the shell.
export function DesktopApp() {
  return (
    <Routes>
      <Route element={<DesktopShell />}>
        <Route index element={<Overview />} />
        <Route path="search" element={<Search />} />
        <Route path="settings" element={<Settings />} />
        <Route path="connect" element={<Connect />} />
        <Route path="stock/:ticker" element={<StockDetail />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
