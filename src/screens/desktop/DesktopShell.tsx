import { NavLink, Outlet } from 'react-router-dom';
import { ConnectionBanner } from '../../ui/ConnectionBanner';
import { Icon } from '../../ui/primitives/Icon';
import { useTheme } from '../../ui/theme/theme';

const NAV = [
  { label: 'Dashboard', to: '/', icon: 'home', end: true },
  { label: 'Markets', to: '/search', icon: 'trend', end: false },
  { label: 'Settings', to: '/settings', icon: 'settings', end: false },
] as const;

const NAV_INERT = [
  { label: 'Watchlist', icon: 'star' },
  { label: 'News & insights', icon: 'news' },
  { label: 'Learn', icon: 'book' },
] as const;

const navClass = ({ isActive }: { isActive: boolean }) =>
  `desk-navitem${isActive ? ' desk-navitem--active' : ''}`;

// Desktop web shell: top nav + sidebar + routed content. Ported from the
// design's art-app.jsx ArtNavigation.
export function DesktopShell() {
  const { dark, setDark } = useTheme();

  return (
    <div className="desk">
      <header className="desk-topnav">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 700,
            fontSize: 'var(--fs-5)',
            letterSpacing: '-0.02em',
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="trend" size={14} style={{ color: '#fff' }} stroke={2.4} />
          </div>
          Equity
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ width: 32, padding: 0 }}
            onClick={() => setDark(!dark)}
            aria-label="Toggle dark mode"
          >
            <Icon name={dark ? 'sun' : 'moon'} size={16} />
          </button>
          <button type="button" className="btn btn-primary btn-sm">
            Deposit
          </button>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: '#FF9500',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
              fontSize: 'var(--fs-3)',
            }}
          >
            J
          </div>
        </div>
      </header>

      <ConnectionBanner />

      <div className="desk-body">
        <aside className="desk-sidebar">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={navClass}>
              <Icon name={n.icon} size={15} /> {n.label}
            </NavLink>
          ))}
          <NavLink to="/connect" className={navClass}>
            <Icon name="wallet" size={15} /> Connect
          </NavLink>
          <div style={{ height: 1, background: 'var(--divider)', margin: '8px 6px' }} />
          {NAV_INERT.map((n) => (
            <div key={n.label} className="desk-navitem desk-navitem--inert" title="Coming soon">
              <Icon name={n.icon} size={15} /> {n.label}
            </div>
          ))}
        </aside>
        <main className="desk-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
