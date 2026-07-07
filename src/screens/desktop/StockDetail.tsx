import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fmtMoney, fmtVolume } from '../../core/format';
import { chartDomain, priceSeries } from '../../core/market/series';
import { computePosition } from '../../core/portfolio/position';
import { useCandles } from '../../data/useCandles';
import { useMarket } from '../../data/useMarket';
import { usePortfolio } from '../../data/usePortfolio';
import { useStockDetail } from '../../data/useStockDetail';
import { AnnotatedChart } from '../../ui/charts/AnnotatedChart';
import { Delta } from '../../ui/primitives/Delta';
import { Icon } from '../../ui/primitives/Icon';
import { StockLogo } from '../../ui/primitives/StockLogo';
import { OrderTicket } from './OrderTicket';

const RANGES = ['1D', '1W', '1M', '3M', '1Y', 'All'] as const;
const MODES = ['line', 'candle'] as const;
type Mode = (typeof MODES)[number];

const AVG_COLOR = '#8A939F';
const EFF_COLOR = '#6E56CF';

function DetailStat({ k, v, tone }: { k: string; v: string | number; tone?: 'up' | 'down' }) {
  return (
    <div style={{ padding: '8px 0' }}>
      <div
        style={{
          fontSize: 'var(--fs-1)',
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        {k}
      </div>
      <div
        className={`ds-mono ${tone ?? ''}`}
        style={{ fontSize: 'var(--fs-4)', fontWeight: 600, marginTop: 2 }}
      >
        {v}
      </div>
    </div>
  );
}

// Desktop stock detail. Ported from the design's stock-detail.jsx PageStockDetail.
export function StockDetail() {
  const { ticker = '' } = useParams();
  const navigate = useNavigate();
  const { trades: allTrades } = useMarket();
  const { holdings } = usePortfolio();
  const { stock, snapshot, loading } = useStockDetail(ticker);
  const [range, setRange] = useState<string>('1Y');
  const [mode, setMode] = useState<Mode>('line');

  const trades = stock ? (allTrades[stock.t] ?? []) : [];
  const seed = stock?.seed ?? 0;
  const last = stock?.last ?? 0;

  const pos = useMemo(() => computePosition(trades), [trades]);
  const series = useMemo(() => priceSeries(seed, last), [seed, last]);
  const dom = useMemo(() => chartDomain(series, trades), [series, trades]);
  const liveCloses = useCandles(ticker);

  if (!stock) {
    return (
      <div className="page" style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: 12 }}>{loading ? 'Loading…' : 'Instrument not found.'}</div>
        {!loading && (
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
            Back to dashboard
          </button>
        )}
      </div>
    );
  }

  const held = holdings.find((h) => h.t === stock.t);
  const marketVal = pos.shares * stock.last;
  const unrealized = marketVal - pos.cost;
  const avgShown = pos.shares > 0 && pos.avg >= dom.yMin && pos.avg <= dom.yMax;
  const effShown =
    pos.shares > 0 &&
    Math.abs(pos.effAvg - pos.avg) / pos.avg > 0.002 &&
    pos.effAvg >= dom.yMin &&
    pos.effAvg <= dom.yMax;
  const stat = (real: number | null | undefined, demo: string) =>
    snapshot ? (real == null ? '—' : `$${real.toFixed(2)}`) : demo;

  return (
    <div className="page" style={{ maxWidth: 1280 }}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: 16, paddingLeft: 6 }}
        onClick={() => navigate(-1)}
      >
        <Icon name="arrowleft" size={15} /> Back
      </button>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 360px',
          gap: 24,
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
          <div className="card" style={{ padding: 22 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <StockLogo ticker={stock.t} size={48} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{ fontWeight: 700, fontSize: 'var(--fs-7)', letterSpacing: '-0.01em' }}
                    >
                      {stock.t}
                    </span>
                    {held && <span className="badge badge-accent">Owned</span>}
                  </div>
                  <div style={{ fontSize: 'var(--fs-3)', color: 'var(--text-tertiary)' }}>
                    {stock.n} · {stock.ex}
                  </div>
                </div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm">
                <Icon name="star" size={14} /> Watch
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 16 }}>
              <span
                className="ds-mono"
                style={{ fontSize: 'var(--fs-9)', fontWeight: 700, letterSpacing: '-0.025em' }}
              >
                $
                {stock.last.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <Delta value={stock.ch} pct />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 12,
                marginBottom: 4,
                gap: 10,
                flexWrap: 'wrap',
              }}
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

            <AnnotatedChart
              seed={stock.seed}
              last={stock.last}
              ch={stock.ch}
              trades={trades}
              mode={mode}
              values={liveCloses ?? undefined}
            />

            {pos.shares > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 16,
                  marginTop: 8,
                  fontSize: 'var(--fs-2)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      border: '2.5px solid var(--up)',
                      background: 'var(--surface)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 8,
                      fontWeight: 800,
                      color: 'var(--up)',
                    }}
                  >
                    B
                  </span>{' '}
                  Buy
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      border: '2.5px solid var(--down)',
                      background: 'var(--surface)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 8,
                      fontWeight: 800,
                      color: 'var(--down)',
                    }}
                  >
                    S
                  </span>{' '}
                  Sell
                </span>
                {avgShown && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        width: 16,
                        height: 0,
                        borderTop: `2px dashed ${AVG_COLOR}`,
                        display: 'inline-block',
                      }}
                    />{' '}
                    Avg cost ${pos.avg.toFixed(2)}
                  </span>
                )}
                {effShown && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        width: 16,
                        height: 0,
                        borderTop: `2px dashed ${EFF_COLOR}`,
                        display: 'inline-block',
                      }}
                    />{' '}
                    Break-even ${pos.effAvg.toFixed(2)}{' '}
                    <span style={{ color: 'var(--text-tertiary)' }}>(incl. realized)</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Key statistics</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0 18px' }}>
              <DetailStat
                k="Open"
                v={stat(snapshot?.open, `$${(stock.last * 0.991).toFixed(2)}`)}
              />
              <DetailStat
                k="Day high"
                v={stat(snapshot?.high, `$${(stock.last * 1.012).toFixed(2)}`)}
              />
              <DetailStat
                k="Day low"
                v={stat(snapshot?.low, `$${(stock.last * 0.985).toFixed(2)}`)}
              />
              <DetailStat
                k="Prev close"
                v={stat(snapshot?.prevClose, `$${(stock.last / (1 + stock.ch / 100)).toFixed(2)}`)}
              />
              <DetailStat
                k="Market cap"
                v={snapshot ? '—' : stock.cap === '—' ? '—' : `$${stock.cap}`}
              />
              <DetailStat k="Volume" v={snapshot ? fmtVolume(snapshot.volume) : '54.2M'} />
              <DetailStat
                k="P/E ratio"
                v={
                  snapshot
                    ? '—'
                    : stock.sector === 'ETF' || stock.sector === 'Crypto'
                      ? '—'
                      : '31.8'
                }
              />
              <DetailStat
                k="52w range"
                v={
                  snapshot
                    ? '—'
                    : `$${(stock.last * 0.7).toFixed(0)}–${(stock.last * 1.2).toFixed(0)}`
                }
              />
            </div>
          </div>

          {trades.length > 0 && (
            <div className="card" style={{ padding: 0 }}>
              <div style={{ padding: '14px 18px', fontWeight: 600 }}>Your trade history</div>
              <table className="tbl">
                <tbody>
                  {trades
                    .slice()
                    .reverse()
                    .map((tr) => {
                      const c = tr.type === 'BUY' ? 'var(--up)' : 'var(--down)';
                      const bg = tr.type === 'BUY' ? 'var(--up-bg)' : 'var(--down-bg)';
                      return (
                        <tr key={`${tr.type}-${tr.pos}`}>
                          <td style={{ paddingLeft: 18, width: 40 }}>
                            <div
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: 7,
                                background: bg,
                                color: c,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: 'var(--fs-2)',
                              }}
                            >
                              {tr.type === 'BUY' ? 'B' : 'S'}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 500, fontSize: 'var(--fs-3)' }}>
                              {tr.type === 'BUY' ? 'Bought' : 'Sold'} {tr.shares} shares
                            </div>
                          </td>
                          <td className="num" style={{ color: 'var(--text-secondary)' }}>
                            @ ${tr.price.toFixed(2)}
                          </td>
                          <td className="num" style={{ paddingRight: 18, fontWeight: 600 }}>
                            {tr.type === 'BUY' ? '-' : '+'}
                            {fmtMoney(tr.price * tr.shares, 2)}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div
          style={{ display: 'flex', flexDirection: 'column', gap: 20, position: 'sticky', top: 20 }}
        >
          {pos.shares > 0 && (
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 12 }}>Your position</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 'var(--fs-1)', color: 'var(--text-tertiary)' }}>
                    Market value
                  </div>
                  <div className="ds-mono" style={{ fontSize: 'var(--fs-6)', fontWeight: 700 }}>
                    {fmtMoney(marketVal, 2)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 'var(--fs-1)', color: 'var(--text-tertiary)' }}>
                    Unrealized P/L
                  </div>
                  <div
                    className={`ds-mono ${unrealized >= 0 ? 'up' : 'down'}`}
                    style={{ fontSize: 'var(--fs-6)', fontWeight: 700 }}
                  >
                    {unrealized >= 0 ? '+' : ''}
                    {fmtMoney(unrealized, 2)}
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px 0',
                  paddingTop: 12,
                  borderTop: '1px solid var(--divider)',
                }}
              >
                <DetailStat k="Shares" v={pos.shares} />
                <DetailStat k="Avg cost" v={`$${pos.avg.toFixed(2)}`} />
                <DetailStat k="Break-even" v={`$${pos.effAvg.toFixed(2)}`} />
                <DetailStat
                  k="Realized P/L"
                  v={`${pos.realized >= 0 ? '+' : ''}${fmtMoney(pos.realized, 2)}`}
                  tone={pos.realized >= 0 ? 'up' : 'down'}
                />
              </div>
            </div>
          )}
          <OrderTicket stock={stock} />
        </div>
      </div>
    </div>
  );
}
