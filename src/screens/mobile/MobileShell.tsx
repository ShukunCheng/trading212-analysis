import { Outlet } from 'react-router-dom';
import { ConnectionBanner } from '../../ui/ConnectionBanner';
import { TabBar } from './TabBar';

// Tabbed layout: scrollable screen content above a fixed bottom tab bar.
// The full-screen stock detail renders outside this layout (no tab bar).
export function MobileShell() {
  return (
    <>
      <ConnectionBanner />
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        <Outlet />
      </div>
      <TabBar />
    </>
  );
}
