import { BrowserRouter } from 'react-router-dom';
import { DataProvider } from './data/DataProvider';
import { DesktopApp } from './screens/desktop/DesktopApp';
import { MobileApp } from './screens/mobile/MobileApp';
import { ThemeProvider } from './ui/theme/ThemeProvider';
import { useMediaQuery } from './ui/useMediaQuery';

function ResponsiveApp() {
  // Phone App below the breakpoint, desktop Product above — same routes + data.
  const isDesktop = useMediaQuery('(min-width: 900px)');
  return isDesktop ? <DesktopApp /> : <MobileApp />;
}

export function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <BrowserRouter>
          <ResponsiveApp />
        </BrowserRouter>
      </DataProvider>
    </ThemeProvider>
  );
}
