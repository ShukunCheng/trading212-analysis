import { type MouseEvent, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fmtMoney } from '../../core/format';
import { SAMPLE } from '../../core/rand';
import { useMarket } from '../../data/useMarket';
import { usePortfolio } from '../../data/usePortfolio';
import { useTickerLookup } from '../../data/useTickerLookup';
import { LineChart } from '../../ui/charts/LineChart';
import { Delta } from '../../ui/primitives/Delta';
import { Icon } from '../../ui/primitives/Icon';
import { Sparkline } from '../../ui/primitives/Sparkline';
import { StockLogo } from '../../ui/primitives/StockLogo';

const FILTERS = ['All', 'Technology', 'ETF', 'Consumer', 'Financials', 'Crypto'] as const;

// Desktop search with a live preview panel. Ported from the design's page-search.jsx.
export function Search() {
  const navigate = useNavigate();
  const { universe } = useMarket();
  const { holdings } = usePortfolio();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<string>('All');
  const [selected, setSelected] = useState('NVDA');
  const extra = useTickerLookup(q);

  const results = useMemo(() => {
    let list = [...universe];
    if (filter !== 'All') {
      list = list.filter((s) => s.sector === filter);
    }
    const term = q.trim().toLowerCase();
    if (term) {
      list = list.filter(
        (s) => s.t.toLowerCase().includes(term) || s.n.toLowerCase().includes(term),
      );
    }
    return list;
  }, [q, filter, universe]);

  const sel = universe.find((s) => s.t === selected) ?? results[0];
  const held = holdings.find((h) => h.t === sel?.t);
  const ownedSet = useMemo(() => new Set(holdings.map((h) => h.t)), [holdings]);
  const detailSeries = useMemo(
    () => (sel ? SAMPLE.spark(sel.seed, 80, sel.ch >= 0 ? 0.45 : 0.55) : []),
    [sel],
  );
  const count = results.length + (extra ? 1 : 0);
  const heading =
    q || filter !== 'All' ? `${count} result${count === 1 ? '' : 's'}` : 'Trending today';

  const onRowEnter = (e: MouseEvent<HTMLDivElement>, ticker: string) => {
    if (ticker !== selected) {
      e.currentTarget.classList.add('s-hover');
    }
  };
  const onRowLeave = (e: MouseEvent<HTMLDivElement>) => e.currentTarget.classList.remove('s-hover');

  return (
    <div className="page">
      <div style={{ maxWidth: 720, margin: '0 auto 8px' }}>
        <div
          style={{
            fontSize: 'var(--fs-8)',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            textAlign: 'center',
            marginBottom: 4,
          }}
        >
          Search the market
        </div>
        <div
          style={{
            fontSize: 'var(--fs-3)',
            color: 'var(--text-secondary)',
            textAlign: 'center',
            marginBottom: 18,
          }}
        >
          Live prices for 12,000+ stocks, ETFs and crypto
        </div>
        <div style={{ position: 'relative' }}>
          <Icon
            name="search"
            size={18}
            style={{
              position: 'absolute',
              left: 16,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-tertiary)',
            }}
          />
          <input
            className="input"
            style={{
              height: 52,
              paddingLeft: 46,
              fontSize: 'var(--fs-5)',
              borderRadius: 'var(--r-lg)',
            }}
            placeholder="Search by ticker or company…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search the market"
          />
          {q && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 30,
                padding: 0,
              }}
              onClick={() => setQ('')}
              aria-label="Clear search"
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            gap: 6,
            marginTop: 14,
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {FILTERS.map((f) => (
            <span
              key={f}
              className={`chip${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 380px',
          gap: 24,
          marginTop: 24,
          alignItems: 'start',
        }}
      >
        <div className="card" style={{ padding: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
            }}
          >
            <span
              style={{
                fontSize: 'var(--fs-2)',
                color: 'var(--text-tertiary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 600,
              }}
            >
              {heading}
            </span>
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 'var(--fs-2)',
                color: 'var(--text-tertiary)',
              }}
            >
              <span className="dot dot-up pulse" /> Live
            </span>
          </div>
          {extra && (
            <div
              className="spec-row"
              style={{
                borderRadius: 0,
                borderLeft: '3px solid transparent',
                borderTop: '1px solid var(--divider)',
              }}
              onClick={() => navigate(`/stock/${extra.t}`)}
              title="Open"
            >
              <StockLogo ticker={extra.t} size={34} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 'var(--fs-4)' }}>{extra.t}</div>
                <div
                  style={{
                    fontSize: 'var(--fs-2)',
                    color: 'var(--text-tertiary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {extra.n} · {extra.ex}
                </div>
              </div>
              <Sparkline
                values={SAMPLE.spark(extra.seed)}
                width={64}
                height={24}
                direction={extra.ch}
              />
              <div style={{ textAlign: 'right', minWidth: 96 }}>
                <div className="ds-mono" style={{ fontSize: 'var(--fs-4)', fontWeight: 600 }}>
                  $
                  {extra.last.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <Delta value={extra.ch} pct />
              </div>
            </div>
          )}
          {results.length === 0 && !extra ? (
            <div style={{ padding: '48px 20px', textAlign: 'center' }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                }}
              >
                <Icon name="search" size={22} />
              </div>
              <div style={{ fontWeight: 600 }}>No matches for "{q}"</div>
              <div
                style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)', marginTop: 4 }}
              >
                Try a different ticker or company name.
              </div>
            </div>
          ) : (
            results.map((s) => (
              <div
                key={s.t}
                className={`spec-row${s.t === selected ? ' s-selected' : ''}`}
                style={{
                  borderRadius: 0,
                  borderLeft:
                    s.t === selected ? '3px solid var(--accent)' : '3px solid transparent',
                  borderTop: '1px solid var(--divider)',
                }}
                onMouseEnter={(e) => onRowEnter(e, s.t)}
                onMouseLeave={onRowLeave}
                onClick={() => setSelected(s.t)}
                onDoubleClick={() => navigate(`/stock/${s.t}`)}
                title="Click to preview · double-click to open"
              >
                <StockLogo ticker={s.t} size={34} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 'var(--fs-4)' }}>{s.t}</span>
                    {ownedSet.has(s.t) && (
                      <span className="badge badge-accent" style={{ fontSize: 10 }}>
                        Owned
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 'var(--fs-2)',
                      color: 'var(--text-tertiary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {s.n} · {s.ex}
                  </div>
                </div>
                <Sparkline values={SAMPLE.spark(s.seed)} width={64} height={24} direction={s.ch} />
                <div style={{ textAlign: 'right', minWidth: 96 }}>
                  <div className="ds-mono" style={{ fontSize: 'var(--fs-4)', fontWeight: 600 }}>
                    $
                    {s.last.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                  <Delta value={s.ch} pct />
                </div>
              </div>
            ))
          )}
        </div>

        {sel && (
          <div
            className="card"
            style={{ padding: 0, position: 'sticky', top: 20, overflow: 'hidden' }}
          >
            <div style={{ padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <StockLogo ticker={sel.t} size={44} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 'var(--fs-6)' }}>{sel.t}</div>
                  <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>
                    {sel.n}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ width: 32, padding: 0 }}
                  aria-label="Watch"
                >
                  <Icon name="star" />
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span
                  className="ds-mono"
                  style={{ fontSize: 'var(--fs-8)', fontWeight: 700, letterSpacing: '-0.02em' }}
                >
                  $
                  {sel.last.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <Delta value={sel.ch} pct />
              </div>
            </div>
            <div style={{ padding: '0 8px' }}>
              <LineChart
                values={detailSeries}
                width={364}
                height={150}
                accent="auto"
                showAxis={false}
              />
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 0,
                padding: '14px 18px',
                borderTop: '1px solid var(--divider)',
                marginTop: 6,
              }}
            >
              {[
                ['Market cap', sel.cap === '—' ? '—' : `$${sel.cap}`],
                ['Exchange', sel.ex],
                ['Sector', sel.sector],
                ['Day change', `${sel.ch >= 0 ? '+' : ''}${sel.ch.toFixed(2)}%`],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '6px 0' }}>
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
                    className="ds-mono"
                    style={{ fontSize: 'var(--fs-3)', fontWeight: 500, marginTop: 1 }}
                  >
                    {v}
                  </div>
                </div>
              ))}
            </div>
            {held && (
              <div
                style={{
                  margin: '0 18px 14px',
                  padding: 12,
                  background: 'var(--accent-bg)',
                  border: '1px solid var(--accent-border)',
                  borderRadius: 'var(--r-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 'var(--fs-2)', color: 'var(--accent)', fontWeight: 600 }}>
                    You own {held.shares} shares
                  </div>
                  <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-secondary)' }}>
                    Avg ${held.avg.toFixed(2)} · {fmtMoney(held.val, 0)}
                  </div>
                </div>
                <div
                  className={`ds-mono ${held.pl >= 0 ? 'up' : 'down'}`}
                  style={{ fontWeight: 600, fontSize: 'var(--fs-4)' }}
                >
                  {held.pl >= 0 ? '+' : ''}
                  {held.plp.toFixed(1)}%
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, padding: '0 18px 18px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => navigate(`/stock/${sel.t}`)}
              >
                Details
              </button>
              <button
                type="button"
                className="btn btn-up"
                style={{ flex: 1 }}
                onClick={() => navigate(`/stock/${sel.t}`)}
              >
                Buy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
