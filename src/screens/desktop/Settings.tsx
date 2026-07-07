import { type ReactNode, useState } from 'react';
import { Icon } from '../../ui/primitives/Icon';
import { useTheme } from '../../ui/theme/theme';

interface Prefs {
  alerts: boolean;
  reinvest: boolean;
  roundup: boolean;
  twoFA: boolean;
  marketing: boolean;
  weekly: boolean;
}

const SECTIONS = [
  ['Profile', 'user'],
  ['Appearance', 'sun'],
  ['Trading', 'trend'],
  ['Notifications', 'bell'],
  ['Security', 'lock'],
] as const;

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

function Row({
  title,
  desc,
  children,
  last = false,
}: {
  title: string;
  desc?: string;
  children: ReactNode;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20,
        padding: '16px 0',
        borderBottom: last ? 'none' : '1px solid var(--divider)',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: 'var(--fs-4)' }}>{title}</div>
        {desc && (
          <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)', marginTop: 2 }}>
            {desc}
          </div>
        )}
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  );
}

function Card({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <div className="card" style={{ padding: '4px 22px 8px' }}>
      <div style={{ padding: '18px 0 6px' }}>
        <div style={{ fontSize: 'var(--fs-5)', fontWeight: 600 }}>{title}</div>
        {desc && (
          <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)', marginTop: 2 }}>
            {desc}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

// Desktop settings. Ported from the design's page-settings.jsx; appearance
// controls drive the whole app through the ThemeProvider.
export function Settings() {
  const { dark, setDark, accent, setAccent, accentOptions } = useTheme();
  const [nav, setNav] = useState<string>('Profile');
  const [prefs, setPrefs] = useState<Prefs>({
    alerts: true,
    reinvest: true,
    roundup: false,
    twoFA: true,
    marketing: false,
    weekly: true,
  });
  const toggle = (k: keyof Prefs) => setPrefs((p) => ({ ...p, [k]: !p[k] }));

  return (
    <div className="page" style={{ maxWidth: 1080 }}>
      <div
        style={{
          fontSize: 'var(--fs-8)',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          marginBottom: 24,
        }}
      >
        Settings
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '220px minmax(0, 1fr)',
          gap: 28,
          alignItems: 'start',
        }}
      >
        <div
          style={{ position: 'sticky', top: 20, display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          {SECTIONS.map(([name, icon]) => (
            <div
              key={name}
              onClick={() => setNav(name)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 'var(--r-md)',
                cursor: 'pointer',
                background: nav === name ? 'var(--bg-subtle)' : 'transparent',
                color: nav === name ? 'var(--text)' : 'var(--text-secondary)',
                fontWeight: nav === name ? 600 : 500,
                fontSize: 'var(--fs-3)',
              }}
            >
              <Icon name={icon} size={16} /> {name}
            </div>
          ))}
          <div style={{ height: 1, background: 'var(--divider)', margin: '8px 12px' }} />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 'var(--r-md)',
              cursor: 'pointer',
              color: 'var(--down)',
              fontWeight: 500,
              fontSize: 'var(--fs-3)',
            }}
          >
            <Icon name="arrowright" size={16} /> Sign out
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {nav === 'Profile' && (
            <>
              <Card title="Profile" desc="Your personal information">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '12px 0',
                    borderBottom: '1px solid var(--divider)',
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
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
                      Individual investor · Verified
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm">
                    Change photo
                  </button>
                </div>
                {(
                  [
                    ['Full name', 'Jordan Mitchell'],
                    ['Email', 'jordan.m@email.com'],
                    ['Phone', '+1 (415) 555-0142'],
                  ] as const
                ).map(([k, v], i, a) => (
                  <Row key={k} title={k} last={i === a.length - 1}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span
                        className="ds-mono"
                        style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)' }}
                      >
                        {v}
                      </span>
                      <button type="button" className="btn btn-ghost btn-sm">
                        Edit
                      </button>
                    </div>
                  </Row>
                ))}
              </Card>
              <Card title="Linked bank" desc="Funding source for deposits">
                <Row title="Chase ••••4821" desc="Primary · verified" last>
                  <span className="badge badge-up">Active</span>
                </Row>
              </Card>
            </>
          )}

          {nav === 'Appearance' && (
            <Card title="Appearance" desc="Customize how the app looks">
              <Row title="Dark mode" desc="Switch between light and dark themes">
                <Sw on={dark} onClick={() => setDark(!dark)} />
              </Row>
              <Row title="Accent color" desc="Used for highlights, links and primary actions">
                <div style={{ display: 'flex', gap: 8 }}>
                  {accentOptions.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAccent(c)}
                      aria-label={`Accent ${c}`}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: c,
                        cursor: 'pointer',
                        border: '2px solid var(--surface)',
                        boxShadow:
                          accent === c ? `0 0 0 2px ${c}` : '0 0 0 1px var(--border-strong)',
                      }}
                    />
                  ))}
                </div>
              </Row>
              <Row title="Number format" desc="Show gains in green, losses in red" last>
                <div className="tabs">
                  <div className="tab active">Green up</div>
                  <div className="tab">Red up</div>
                </div>
              </Row>
            </Card>
          )}

          {nav === 'Trading' && (
            <Card title="Trading preferences" desc="Defaults applied to new orders">
              <Row title="Reinvest dividends" desc="Automatically buy more when dividends are paid">
                <Sw on={prefs.reinvest} onClick={() => toggle('reinvest')} />
              </Row>
              <Row title="Round-ups" desc="Invest spare change from linked card purchases">
                <Sw on={prefs.roundup} onClick={() => toggle('roundup')} />
              </Row>
              <Row title="Default order type">
                <div className="tabs">
                  <div className="tab active">Market</div>
                  <div className="tab">Limit</div>
                </div>
              </Row>
              <Row title="Base currency" last>
                <span
                  className="ds-mono"
                  style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)' }}
                >
                  USD ($)
                </span>
              </Row>
            </Card>
          )}

          {nav === 'Notifications' && (
            <Card title="Notifications" desc="Choose what you want to hear about">
              <Row title="Price alerts" desc="When a watched stock crosses your target">
                <Sw on={prefs.alerts} onClick={() => toggle('alerts')} />
              </Row>
              <Row title="Weekly summary" desc="Portfolio performance recap every Monday">
                <Sw on={prefs.weekly} onClick={() => toggle('weekly')} />
              </Row>
              <Row title="Product & marketing" desc="News, features and offers">
                <Sw on={prefs.marketing} onClick={() => toggle('marketing')} />
              </Row>
              <Row title="Order confirmations" desc="Email receipt for every executed trade" last>
                <span className="badge badge-neutral">Always on</span>
              </Row>
            </Card>
          )}

          {nav === 'Security' && (
            <>
              <Card title="Security" desc="Protect your account">
                <Row title="Two-factor authentication" desc="Require a code at sign-in">
                  <Sw on={prefs.twoFA} onClick={() => toggle('twoFA')} />
                </Row>
                <Row title="Password" desc="Last changed 3 months ago">
                  <button type="button" className="btn btn-secondary btn-sm">
                    Change
                  </button>
                </Row>
                <Row title="Biometric unlock" desc="Face ID on this device" last>
                  <span className="badge badge-up">Enabled</span>
                </Row>
              </Card>
              <Card title="Danger zone">
                <Row title="Close account" desc="Permanently delete your account and data" last>
                  <button type="button" className="btn btn-danger btn-sm">
                    Close account
                  </button>
                </Row>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
