import { NavLink } from 'react-router-dom';
import { Icon } from '../../ui/primitives/Icon';

const TABS = [
  { to: '/', label: 'Portfolio', icon: 'portfolio', end: true },
  { to: '/search', label: 'Search', icon: 'search', end: false },
  { to: '/settings', label: 'Settings', icon: 'settings', end: false },
] as const;

// Bottom tab bar. Ported from the design's mobile-pages.jsx MTabBar (now driven
// by the router so the browser back button and deep links work).
export function TabBar() {
  return (
    <nav
      style={{
        display: 'flex',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg)',
        padding: '8px 8px 10px',
        flexShrink: 0,
      }}
    >
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} style={{ flex: 1, textDecoration: 'none' }}>
          {({ isActive }) => (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
                padding: '4px 0',
                color: isActive ? 'var(--accent)' : 'var(--text-tertiary)',
              }}
            >
              <Icon name={t.icon} size={22} stroke={isActive ? 2.1 : 1.7} />
              <span style={{ fontSize: 10.5, fontWeight: isActive ? 600 : 500 }}>{t.label}</span>
            </div>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
