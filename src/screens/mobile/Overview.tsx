import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fmtMoney } from '../../core/format';
import { SAMPLE } from '../../core/rand';
import { usePortfolio } from '../../data/usePortfolio';
import { Delta } from '../../ui/primitives/Delta';
import { Icon } from '../../ui/primitives/Icon';
import { Sparkline } from '../../ui/primitives/Sparkline';
import { StockLogo } from '../../ui/primitives/StockLogo';
import { MHead } from './MHead';

const RANGES = ['1D', '1W', '1M', '3M', '1Y', 'All'] as const;

// Portfolio home. Ported from the design's mobile-pages.jsx MobileOverview.
export function Overview() {
  const navigate = useNavigate();
  const { holdings, portfolio } = usePortfolio();
  const [range, setRange] = useState<string>('1M');

  const series = useMemo(() => {
    const raw = SAMPLE.spark(41, 60, 0.455);
    const mn = Math.min(...raw);
    const mx = Math.max(...raw);
    const spread = mx - mn || 1;
    const target = portfolio.value;
    const lo = target * 0.84;
    const sc = raw.map((v) => lo + ((v - mn) / spread) * (target * 1.02 - lo));
    const end = sc[sc.length - 1] ?? target;
    const shift = target - end;
    return sc.map((v) => v + shift);
  }, [portfolio.value]);

  const today = portfolio.todayPL;
  const todayP = portfolio.invested ? (today / portfolio.invested) * 100 : 0;

  return (
    <>
      <MHead
        title="Jordan"
        sub="Good afternoon"
        right={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: 'none',
                background: 'var(--bg-subtle)',
                position: 'relative',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
              }}
              aria-label="Notifications"
            >
              <Icon name="bell" size={17} />
              <span
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 9,
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  background: 'var(--down)',
                }}
              />
            </button>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: '#FF9500',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
              }}
            >
              J
            </div>
          </div>
        }
      />
      <div style={{ padding: '14px 18px 20px' }}>
        <div
          style={{
            borderRadius: 'var(--r-lg)',
            padding: 18,
            color: '#fff',
            marginBottom: 16,
            background:
              'linear-gradient(140deg, var(--accent), color-mix(in oklab, var(--accent), #111827 42%))',
          }}
        >
          <div style={{ fontSize: 'var(--fs-2)', opacity: 0.85 }}>Total portfolio value</div>
          <div
            className="ds-mono"
            style={{
              fontSize: 'var(--fs-9)',
              fontWeight: 700,
              letterSpacing: '-0.025em',
              marginTop: 2,
            }}
          >
            {fmtMoney(portfolio.value, 0)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                background: 'rgba(255,255,255,0.2)',
                padding: '2px 8px',
                borderRadius: 999,
                fontSize: 'var(--fs-2)',
                fontWeight: 600,
              }}
            >
              <Icon name="arrowup" size={11} stroke={2.4} /> {fmtMoney(today, 0)} (
              {todayP.toFixed(2)}%)
            </span>
            <span style={{ fontSize: 'var(--fs-2)', opacity: 0.85 }}>today</span>
          </div>
          <div style={{ marginTop: 6, marginLeft: -4 }}>
            <Sparkline values={series} width={320} height={52} direction={1} />
          </div>
        </div>

        <div className="tabs" style={{ display: 'flex', width: '100%', marginBottom: 16 }}>
          {RANGES.map((r) => (
            <div
              key={r}
              className={`tab ${range === r ? 'active' : ''}`}
              onClick={() => setRange(r)}
              style={{ flex: 1, textAlign: 'center' }}
            >
              {r}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>Today</div>
            <div
              className="ds-mono up"
              style={{ fontSize: 'var(--fs-5)', fontWeight: 600, marginTop: 2 }}
            >
              +{fmtMoney(today, 2)}
            </div>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>Cash</div>
            <div
              className="ds-mono"
              style={{ fontSize: 'var(--fs-5)', fontWeight: 600, marginTop: 2 }}
            >
              {fmtMoney(portfolio.cash, 2)}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <div style={{ fontSize: 'var(--fs-5)', fontWeight: 600 }}>Positions</div>
          <span style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
            {holdings.length} holdings
          </span>
        </div>
        {holdings.map((h) => (
          <button
            key={h.t}
            type="button"
            onClick={() => navigate(`/stock/${h.t}`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 0',
              borderBottom: '1px solid var(--divider)',
              width: '100%',
              background: 'transparent',
              border: 'none',
              borderBottomStyle: 'solid',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <StockLogo ticker={h.t} size={38} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 'var(--fs-4)', color: 'var(--text)' }}>
                {h.t}
              </div>
              <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
                {h.shares} shares
              </div>
            </div>
            <Sparkline values={SAMPLE.spark(h.seed)} width={48} height={22} direction={h.ch} />
            <div style={{ textAlign: 'right' }}>
              <div
                className="ds-mono"
                style={{ fontSize: 'var(--fs-4)', fontWeight: 600, color: 'var(--text)' }}
              >
                {fmtMoney(h.val, 0)}
              </div>
              <Delta value={h.ch} pct />
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
