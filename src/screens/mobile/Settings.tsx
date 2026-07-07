import { type ReactNode, useState } from 'react';
import { Icon } from '../../ui/primitives/Icon';
import { useTheme } from '../../ui/theme/theme';
import { MHead } from './MHead';

interface Prefs {
  alerts: boolean;
  reinvest: boolean;
  roundup: boolean;
  weekly: boolean;
  twoFA: boolean;
}

function Sw({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <div
      className={`switch${on ? ' on' : ''}`}
      onClick={onClick}
      role="switch"
      aria-checked={on}
      tabIndex={0}
    />
  );
}

function Row(props: {
  icon?: string;
  title: string;
  desc?: string;
  right?: ReactNode;
  last?: boolean;
}) {
  const { icon, title, desc, right, last = false } = props;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '13px 16px',
        borderBottom: last ? 'none' : '1px solid var(--divider)',
      }}
    >
      {icon && (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 'var(--r-sm)',
            background: 'var(--bg-subtle)',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name={icon} size={16} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 'var(--fs-4)', fontWeight: 500 }}>{title}</div>
        {desc && (
          <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>{desc}</div>
        )}
      </div>
      {right}
    </div>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div
        style={{
          fontSize: 'var(--fs-1)',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'var(--text-tertiary)',
          padding: '0 4px 8px',
        }}
      >
        {label}
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

// Settings. Ported from the design's mobile-pages.jsx MobileSettings; the theme
// toggles (dark mode + accent) are wired to the real ThemeProvider.
export function Settings() {
  const { dark, setDark, accent, setAccent, accentOptions } = useTheme();
  const [p, setP] = useState<Prefs>({
    alerts: true,
    reinvest: true,
    roundup: false,
    weekly: true,
    twoFA: true,
  });
  const tg = (k: keyof Prefs) => setP((s) => ({ ...s, [k]: !s[k] }));

  return (
    <>
      <MHead title="Settings" large />
      <div style={{ padding: '8px 18px 20px' }}>
        <div
          className="card"
          style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: '#FF9500',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 'var(--fs-7)',
            }}
          >
            J
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)' }}>Jordan Mitchell</div>
            <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
              Verified · jordan.m@email.com
            </div>
          </div>
          <Icon name="chevr" size={16} style={{ color: 'var(--text-tertiary)' }} />
        </div>

        <Group label="Appearance">
          <Row
            icon={dark ? 'moon' : 'sun'}
            title="Dark mode"
            desc="Light or dark theme"
            right={<Sw on={dark} onClick={() => setDark(!dark)} />}
          />
          <Row
            icon="grid"
            title="Accent color"
            last
            right={
              <div style={{ display: 'flex', gap: 7 }}>
                {accentOptions.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccent(c)}
                    aria-label={`Accent ${c}`}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: c,
                      cursor: 'pointer',
                      border: '2px solid var(--surface)',
                      boxShadow: accent === c ? `0 0 0 2px ${c}` : '0 0 0 1px var(--border-strong)',
                    }}
                  />
                ))}
              </div>
            }
          />
        </Group>

        <Group label="Trading">
          <Row
            icon="trend"
            title="Reinvest dividends"
            right={<Sw on={p.reinvest} onClick={() => tg('reinvest')} />}
          />
          <Row
            icon="dollar"
            title="Round-ups"
            desc="Invest spare change"
            last
            right={<Sw on={p.roundup} onClick={() => tg('roundup')} />}
          />
        </Group>

        <Group label="Notifications">
          <Row
            icon="bell"
            title="Price alerts"
            right={<Sw on={p.alerts} onClick={() => tg('alerts')} />}
          />
          <Row
            icon="news"
            title="Weekly summary"
            last
            right={<Sw on={p.weekly} onClick={() => tg('weekly')} />}
          />
        </Group>

        <Group label="Security">
          <Row
            icon="lock"
            title="Two-factor auth"
            right={<Sw on={p.twoFA} onClick={() => tg('twoFA')} />}
          />
          <Row
            icon="user"
            title="Account & privacy"
            last
            right={<Icon name="chevr" size={15} style={{ color: 'var(--text-tertiary)' }} />}
          />
        </Group>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%', color: 'var(--down)' }}
        >
          Sign out
        </button>
      </div>
    </>
  );
}
