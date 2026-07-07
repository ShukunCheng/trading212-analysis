import { type ReactNode, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fmtMoney } from '../../core/format';
import { SAMPLE } from '../../core/rand';
import { usePortfolio } from '../../data/usePortfolio';
import type { HoverCandle } from '../../ui/charts/HoverCandleChart';
import { HoverCandleChart } from '../../ui/charts/HoverCandleChart';
import { HoverLineChart } from '../../ui/charts/HoverLineChart';
import { Delta } from '../../ui/primitives/Delta';
import { Donut } from '../../ui/primitives/Donut';
import { Icon } from '../../ui/primitives/Icon';
import { Sparkline } from '../../ui/primitives/Sparkline';
import { StockLogo } from '../../ui/primitives/StockLogo';

const RANGES = ['1D', '1W', '1M', '3M', '1Y', 'All'] as const;
const MODES = ['line', 'candle'] as const;
type Mode = (typeof MODES)[number];

function OvStat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: ReactNode;
  tone?: 'up' | 'down';
}) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div
        style={{
          fontSize: 'var(--fs-2)',
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          fontWeight: 600,
        }}
      >
        {label}
      </div>
      <div
        className={`ds-mono ${tone ?? ''}`}
        style={{ fontSize: 'var(--fs-7)', fontWeight: 700, letterSpacing: '-0.02em', marginTop: 6 }}
      >
        {value}
      </div>
      {sub}
    </div>
  );
}

// Desktop dashboard. Ported from the design's page-overview.jsx.
export function Overview() {
  const navigate = useNavigate();
  const { holdings, portfolio, allocation, activity } = usePortfolio();
  const [range, setRange] = useState<string>('1M');
  const [mode, setMode] = useState<Mode>('line');

  const series = useMemo(() => {
    const raw = SAMPLE.spark(41, 90, 0.455);
    const mn = Math.min(...raw);
    const mx = Math.max(...raw);
    const spread = mx - mn || 1;
    const target = portfolio.value;
    const lo = target * 0.82;
    const scaled = raw.map((v) => lo + ((v - mn) / spread) * (target * 1.02 - lo));
    const end = scaled[scaled.length - 1] ?? target;
    const shift = target - end;
    return scaled.map((v) => v + shift);
  }, [portfolio.value]);

  const dateLabels = useMemo(() => {
    const n = series.length;
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (n - 1 - i));
      out.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    return out;
  }, [series]);

  const candles = useMemo<HoverCandle[]>(() => {
    const step = 3;
    const out: HoverCandle[] = [];
    for (let i = 0; i < series.length; i += step) {
      const s = series.slice(i, i + step);
      if (s.length === 0) continue;
      out.push({
        o: s[0] ?? 0,
        c: s[s.length - 1] ?? 0,
        h: Math.max(...s),
        l: Math.min(...s),
        label: dateLabels[Math.min(i + s.length - 1, dateLabels.length - 1)] ?? '',
      });
    }
    return out;
  }, [series, dateLabels]);

  const pl = portfolio.totalPL;
  const plp = portfolio.totalCost ? (pl / portfolio.totalCost) * 100 : 0;
  const today = portfolio.todayPL;
  const todayP = portfolio.invested ? (today / portfolio.invested) * 100 : 0;
  const movers = [...holdings].sort((a, b) => b.ch - a.ch).slice(0, 4);

  return (
    <div
      className="page"
      style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 24 }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
        <div className="card" style={{ padding: 24 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <div style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)' }}>
                Total portfolio value
              </div>
              <div
                className="ds-mono"
                style={{
                  fontSize: 'var(--fs-9)',
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.05,
                  marginTop: 4,
                }}
              >
                {fmtMoney(portfolio.value, 2)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                <Delta value={todayP} pct />
                <span
                  className={`ds-mono ${today >= 0 ? 'up' : 'down'}`}
                  style={{ fontSize: 'var(--fs-3)', fontWeight: 600 }}
                >
                  {today >= 0 ? '+' : ''}
                  {fmtMoney(today, 2)}
                </span>
                <span style={{ fontSize: 'var(--fs-3)', color: 'var(--text-tertiary)' }}>
                  today
                </span>
              </div>
            </div>
            <div
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}
            >
              <div className="tabs">
                {MODES.map((m) => (
                  <div
                    key={m}
                    className={`tab ${mode === m ? 'active' : ''}`}
                    onClick={() => setMode(m)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      textTransform: 'capitalize',
                    }}
                  >
                    <Icon name={m === 'line' ? 'trend' : 'candle'} size={12} /> {m}
                  </div>
                ))}
              </div>
              <div className="tabs">
                {RANGES.map((r) => (
                  <div
                    key={r}
                    className={`tab ${range === r ? 'active' : ''}`}
                    onClick={() => setRange(r)}
                  >
                    {r}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            {mode === 'line' ? (
              <HoverLineChart
                values={series}
                labels={dateLabels}
                width={840}
                height={260}
                accent="auto"
                money
              />
            ) : (
              <HoverCandleChart candles={candles} width={840} height={260} money />
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          <OvStat
            label="Invested"
            value={fmtMoney(portfolio.invested, 0)}
            sub={
              <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)', marginTop: 4 }}>
                {holdings.length} positions
              </div>
            }
          />
          <OvStat
            label="Total return"
            tone={pl >= 0 ? 'up' : 'down'}
            value={`${pl >= 0 ? '+' : ''}${fmtMoney(pl, 0)}`}
            sub={
              <div style={{ marginTop: 6 }}>
                <Delta value={plp} pct />
              </div>
            }
          />
          <OvStat
            label="Cash"
            value={fmtMoney(portfolio.cash, 0)}
            sub={
              <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)', marginTop: 4 }}>
                Available to invest
              </div>
            }
          />
          <OvStat
            label="vs S&P 500"
            tone="up"
            value="+5.8 pp"
            sub={
              <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)', marginTop: 4 }}>
                YTD outperformance
              </div>
            }
          />
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 18px',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)' }}>Holdings</div>
              <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
                Detailed results per position · double-click to open
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn btn-secondary btn-sm">
                <Icon name="filter" size={13} /> Filter
              </button>
              <button type="button" className="btn btn-secondary btn-sm">
                <Icon name="download" size={13} /> Export
              </button>
            </div>
          </div>
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>Asset</th>
                <th className="num">Shares</th>
                <th className="num">Avg cost</th>
                <th className="num">Last</th>
                <th className="num">Today</th>
                <th className="num">Value</th>
                <th className="num">Total P/L</th>
                <th
                  className="num"
                  style={{ paddingRight: 18 }}
                  title="P/L including realized gains from sold shares (vs. break-even price)"
                >
                  Break-even P/L
                </th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((h) => (
                <tr
                  key={h.t}
                  style={{ cursor: 'pointer' }}
                  onDoubleClick={() => navigate(`/stock/${h.t}`)}
                  title="Double-click to open"
                >
                  <td style={{ paddingLeft: 18 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <StockLogo ticker={h.t} size={30} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 'var(--fs-3)' }}>{h.t}</div>
                        <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
                          {h.n}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="num">{h.shares}</td>
                  <td className="num" style={{ color: 'var(--text-secondary)' }}>
                    ${h.avg.toFixed(2)}
                  </td>
                  <td className="num" style={{ fontWeight: 600 }}>
                    ${h.last.toFixed(2)}
                  </td>
                  <td className="num">
                    <Delta value={h.ch} pct />
                  </td>
                  <td className="num" style={{ fontWeight: 600 }}>
                    {fmtMoney(h.val, 0)}
                  </td>
                  <td className="num">
                    <div className={h.pl >= 0 ? 'up' : 'down'} style={{ fontWeight: 600 }}>
                      {h.pl >= 0 ? '+' : ''}
                      {fmtMoney(h.pl, 0)}
                    </div>
                    <div
                      className={`ds-mono ${h.pl >= 0 ? 'up' : 'down'}`}
                      style={{ fontSize: 'var(--fs-2)' }}
                    >
                      {h.plp >= 0 ? '+' : ''}
                      {h.plp.toFixed(1)}%
                    </div>
                  </td>
                  <td className="num" style={{ paddingRight: 18 }}>
                    <div className={h.breakEvenPL >= 0 ? 'up' : 'down'} style={{ fontWeight: 600 }}>
                      {h.breakEvenPL >= 0 ? '+' : ''}
                      {fmtMoney(h.breakEvenPL, 0)}
                    </div>
                    <div
                      className="ds-mono"
                      style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}
                    >
                      {h.realized
                        ? `${h.realized >= 0 ? '+' : ''}${fmtMoney(h.realized, 0)} realized`
                        : 'no sells'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 14 }}>Allocation</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Donut
              size={120}
              thickness={18}
              data={allocation.map((a) => ({ value: a.pct, color: a.color }))}
              label={`$${(portfolio.value / 1000).toFixed(1)}k`}
              sublabel="net"
            />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {allocation.map((a) => (
                <div
                  key={a.name}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--fs-2)' }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: a.color }} />
                  <span style={{ flex: 1 }}>{a.name}</span>
                  <span className="ds-mono" style={{ color: 'var(--text-secondary)' }}>
                    {a.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '14px 16px 8px', fontWeight: 600 }}>Today's movers</div>
          {movers.map((h) => (
            <div
              key={h.t}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 16px',
                borderTop: '1px solid var(--divider)',
                cursor: 'pointer',
              }}
              onDoubleClick={() => navigate(`/stock/${h.t}`)}
              title="Double-click to open"
            >
              <StockLogo ticker={h.t} size={28} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 'var(--fs-3)' }}>{h.t}</div>
                <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
                  ${h.last.toFixed(2)}
                </div>
              </div>
              <Sparkline values={SAMPLE.spark(h.seed)} width={54} height={20} direction={h.ch} />
              <Delta value={h.ch} pct />
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '14px 16px 8px', fontWeight: 600 }}>Recent activity</div>
          {activity.map((x) => {
            const color =
              x.type === 'BUY'
                ? 'var(--up)'
                : x.type === 'SELL'
                  ? 'var(--down)'
                  : x.type === 'DIV'
                    ? 'var(--accent)'
                    : 'var(--text-secondary)';
            const bg =
              x.type === 'BUY'
                ? 'var(--up-bg)'
                : x.type === 'SELL'
                  ? 'var(--down-bg)'
                  : x.type === 'DIV'
                    ? 'var(--accent-bg)'
                    : 'var(--bg-subtle)';
            const label =
              x.type === 'DEP'
                ? 'Cash deposit'
                : x.type === 'DIV'
                  ? `Dividend · ${x.sym}`
                  : `${x.type === 'BUY' ? 'Bought' : 'Sold'} ${x.sym}`;
            const icon =
              x.type === 'BUY'
                ? 'arrowdown'
                : x.type === 'SELL'
                  ? 'arrowup'
                  : x.type === 'DIV'
                    ? 'dollar'
                    : 'plus';
            return (
              <div
                key={`${x.type}-${x.sym ?? 'cash'}-${x.when}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 16px',
                  borderTop: '1px solid var(--divider)',
                }}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    background: bg,
                    color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name={icon} size={13} stroke={2} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500, fontSize: 'var(--fs-3)' }}>{label}</div>
                  <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
                    {x.when}
                  </div>
                </div>
                <div className="ds-mono" style={{ fontSize: 'var(--fs-3)', fontWeight: 600 }}>
                  {x.type === 'BUY' ? '-' : '+'}
                  {fmtMoney(x.total, 0)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
