import { Link } from 'react-router-dom';
import { useConnection } from '../data/useConnection';
import { Icon } from './primitives/Icon';

const STYLES = {
  demo: {
    bg: 'var(--accent-bg)',
    color: 'var(--accent)',
    icon: 'info',
    text: 'Demo data — sample portfolio.',
    cta: 'Connect accounts',
  },
  connecting: {
    bg: 'var(--bg-subtle)',
    color: 'var(--text-secondary)',
    icon: 'refresh',
    text: 'Connecting…',
    cta: '',
  },
  live: {
    bg: 'var(--up-bg)',
    color: 'var(--up-strong)',
    icon: 'success',
    text: 'Live data',
    cta: 'Manage',
  },
  error: {
    bg: 'var(--down-bg)',
    color: 'var(--down)',
    icon: 'warn',
    text: 'Connection error',
    cta: 'Fix',
  },
} as const;

// Thin status strip linking to the Connect screen. Lives at the top of each shell.
export function ConnectionBanner() {
  const { status, error } = useConnection();
  const s = STYLES[status];
  const text = status === 'error' && error ? `Connection error: ${error}` : s.text;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 16px',
        background: s.bg,
        color: s.color,
        fontSize: 'var(--fs-2)',
        fontWeight: 500,
        flexShrink: 0,
      }}
    >
      <Icon name={s.icon} size={13} />
      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {text}
      </span>
      {s.cta && (
        <Link to="/connect" style={{ color: 'inherit', fontWeight: 600, textDecoration: 'none' }}>
          {s.cta} →
        </Link>
      )}
    </div>
  );
}
