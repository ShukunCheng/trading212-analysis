import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fmtMoney, fmtVolume } from '../../core/format';
import { chartDomain, priceSeries } from '../../core/market/series';
import { computePosition } from '../../core/portfolio/position';
import { useCandles } from '../../data/useCandles';
import { useMarket } from '../../data/useMarket';
import { useStockDetail } from '../../data/useStockDetail';
import { AnnotatedChart } from '../../ui/charts/AnnotatedChart';
import { Delta } from '../../ui/primitives/Delta';
import { Icon } from '../../ui/primitives/Icon';
import { StockLogo } from '../../ui/primitives/StockLogo';
import { OrderSheet } from './OrderSheet';

const RANGES = ['1D', '1W', '1M', '3M', '1Y', 'All'] as const;
const MODES = ['line', 'candle'] as const;
type Mode = (typeof MODES)[number];

function Stat({ k, v, tone }: { k: string; v: string | number; tone?: 'up' | 'down' }) {
  return (
    <div style={{ padding: '7px 0' }}>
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
        style={{ fontSize: 'var(--fs-4)', fontWeight: 600, marginTop: 1 }}
      >
        {v}
      </div>
    </div>
  );
}

// Stock detail. Ported from the design's mobile-detail.jsx MobileStockDetail.
export function StockDetail() {
  const { ticker = '' } = useParams();
  const navigate = useNavigate();
  const { trades: allTrades } = useMarket();
  const { stock, snapshot, loading } = useStockDetail(ticker);
  const [range, setRange] = useState<string>('1Y');
  const [mode, setMode] = useState<Mode>('line');
  const [sheet, setSheet] = useState<'buy' | 'sell' | null>(null);

  const trades = stock ? (allTrades[stock.t] ?? []) : [];
  const seed = stock?.seed ?? 0;
  const last = stock?.last ?? 0;

  const pos = useMemo(() => computePosition(trades), [trades]);
  const series = useMemo(() => priceSeries(seed, last), [seed, last]);
  const dom = useMemo(() => chartDomain(series, trades), [series, trades]);
  const liveCloses = useCandles(ticker);

  if (!stock) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <div style={{ marginBottom: 12 }}>{loading ? 'Loading…' : 'Instrument not found.'}</div>
        {!loading && (
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
            Back to portfolio
          </button>
        )}
      </div>
    );
  }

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
  const volume = snapshot ? fmtVolume(snapshot.volume) : '54.2M';

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 16px',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          aria-label="Back"
          onClick={() => navigate(-1)}
          style={{
            width: 34,
            height: 34,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: 'var(--text)',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Icon name="arrowleft" size={20} />
        </button>
        <StockLogo ticker={stock.t} size={30} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 'var(--fs-4)' }}>{stock.t}</div>
          <div style={{ fontSize: 'var(--fs-1)', color: 'var(--text-tertiary)' }}>{stock.ex}</div>
        </div>
        <button
          type="button"
          aria-label="Add to watchlist"
          style={{
            width: 34,
            height: 34,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
          }}
        >
          <Icon name="star" size={18} />
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px 20px' }}>
        <div
          className="ds-mono"
          style={{
            fontSize: 'var(--fs-9)',
            fontWeight: 700,
            letterSpacing: '-0.025em',
            lineHeight: 1,
          }}
        >
          $
          {stock.last.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
          <Delta value={stock.ch} pct />
          <span style={{ fontSize: 'var(--fs-2)', color: 'var(--text-secondary)' }}>
            {stock.ch >= 0 ? '+' : ''}
            {((stock.last * stock.ch) / 100).toFixed(2)} today
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14, marginBottom: 4 }}>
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
        </div>

        <div style={{ margin: '0 -6px' }}>
          <AnnotatedChart
            seed={stock.seed}
            last={stock.last}
            ch={stock.ch}
            trades={trades}
            mode={mode}
            width={372}
            height={210}
            values={liveCloses ?? undefined}
          />
        </div>

        {pos.shares > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              margin: '6px 0 4px',
              fontSize: 'var(--fs-1)',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  border: '2px solid var(--up)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 7,
                  fontWeight: 800,
                  color: 'var(--up)',
                }}
              >
                B
              </span>{' '}
              Buy
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  border: '2px solid var(--down)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 7,
                  fontWeight: 800,
                  color: 'var(--down)',
                }}
              >
                S
              </span>{' '}
              Sell
            </span>
            {avgShown && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 14, borderTop: '2px dashed #8A939F' }} /> Avg $
                {pos.avg.toFixed(2)}
              </span>
            )}
            {effShown && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 14, borderTop: '2px dashed #6E56CF' }} /> Break-even $
                {pos.effAvg.toFixed(2)}
              </span>
            )}
          </div>
        )}

        <div className="tabs" style={{ display: 'flex', width: '100%', margin: '12px 0 16px' }}>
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

        {pos.shares > 0 && (
          <div className="card" style={{ marginBottom: 16 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: 10,
              }}
            >
              <span style={{ fontWeight: 600 }}>Your position</span>
              <span className={`badge ${unrealized >= 0 ? 'badge-up' : 'badge-down'}`}>
                {unrealized >= 0 ? '+' : ''}
                {fmtMoney(unrealized, 0)}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 0' }}>
              <Stat k="Shares" v={pos.shares} />
              <Stat k="Market value" v={fmtMoney(marketVal, 2)} />
              <Stat k="Avg cost" v={`$${pos.avg.toFixed(2)}`} />
              <Stat k="Break-even" v={`$${pos.effAvg.toFixed(2)}`} />
              {pos.realized !== 0 && (
                <Stat
                  k="Realized P/L"
                  v={`${pos.realized >= 0 ? '+' : ''}${fmtMoney(pos.realized, 2)}`}
                  tone={pos.realized >= 0 ? 'up' : 'down'}
                />
              )}
              <Stat
                k="Total incl. realized"
                v={`${unrealized + pos.realized >= 0 ? '+' : ''}${fmtMoney(unrealized + pos.realized, 2)}`}
                tone={unrealized + pos.realized >= 0 ? 'up' : 'down'}
              />
            </div>
          </div>
        )}

        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Key statistics</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Stat k="Open" v={stat(snapshot?.open, `$${(stock.last * 0.991).toFixed(2)}`)} />
            <Stat
              k="Prev close"
              v={stat(snapshot?.prevClose, `$${(stock.last / (1 + stock.ch / 100)).toFixed(2)}`)}
            />
            <Stat k="Day high" v={stat(snapshot?.high, `$${(stock.last * 1.012).toFixed(2)}`)} />
            <Stat k="Day low" v={stat(snapshot?.low, `$${(stock.last * 0.985).toFixed(2)}`)} />
            <Stat k="Market cap" v={snapshot ? '—' : stock.cap === '—' ? '—' : `$${stock.cap}`} />
            <Stat k="Volume" v={volume} />
          </div>
        </div>

        {trades.length > 0 && (
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '13px 16px', fontWeight: 600 }}>Trade history</div>
            {trades
              .slice()
              .reverse()
              .map((tr) => {
                const c = tr.type === 'BUY' ? 'var(--up)' : 'var(--down)';
                const bg = tr.type === 'BUY' ? 'var(--up-bg)' : 'var(--down-bg)';
                return (
                  <div
                    key={`${tr.type}-${tr.pos}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '11px 16px',
                      borderTop: '1px solid var(--divider)',
                    }}
                  >
                    <div
                      style={{
                        width: 30,
                        height: 30,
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
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: 'var(--fs-3)' }}>
                        {tr.type === 'BUY' ? 'Bought' : 'Sold'} {tr.shares}
                      </div>
                      <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
                        @ ${tr.price.toFixed(2)}
                      </div>
                    </div>
                    <div className="ds-mono" style={{ fontSize: 'var(--fs-3)', fontWeight: 600 }}>
                      {tr.type === 'BUY' ? '-' : '+'}
                      {fmtMoney(tr.price * tr.shares, 0)}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          gap: 10,
          padding: '12px 16px',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg)',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          className="btn btn-down btn-lg"
          style={{ flex: 1 }}
          onClick={() => setSheet('sell')}
        >
          Sell
        </button>
        <button
          type="button"
          className="btn btn-up btn-lg"
          style={{ flex: 1 }}
          onClick={() => setSheet('buy')}
        >
          Buy
        </button>
      </div>

      {sheet && <OrderSheet stock={stock} initialSide={sheet} onClose={() => setSheet(null)} />}
    </div>
  );
}
