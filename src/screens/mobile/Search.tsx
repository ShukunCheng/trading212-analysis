import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SAMPLE } from '../../core/rand';
import { useMarket } from '../../data/useMarket';
import { usePortfolio } from '../../data/usePortfolio';
import { useTickerLookup } from '../../data/useTickerLookup';
import { Delta } from '../../ui/primitives/Delta';
import { Icon } from '../../ui/primitives/Icon';
import { Sparkline } from '../../ui/primitives/Sparkline';
import { StockLogo } from '../../ui/primitives/StockLogo';

const FILTERS = ['All', 'Technology', 'ETF', 'Consumer', 'Financials', 'Crypto'] as const;

// Search / discover. Ported from the design's mobile-pages.jsx MobileSearch.
// When connected, the curated list shows real prices and any US ticker can be
// looked up live.
export function Search() {
  const navigate = useNavigate();
  const { universe } = useMarket();
  const { holdings } = usePortfolio();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<string>('All');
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

  const all = extra ? [extra, ...results] : results;
  const ownedSet = useMemo(() => new Set(holdings.map((h) => h.t)), [holdings]);
  const heading =
    q || filter !== 'All' ? `${all.length} result${all.length === 1 ? '' : 's'}` : 'Trending today';

  return (
    <>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: 'var(--bg)',
          padding: '16px 18px 10px',
        }}
      >
        <div
          style={{
            fontSize: 'var(--fs-8)',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            marginBottom: 12,
          }}
        >
          Search
        </div>
        <div style={{ position: 'relative' }}>
          <Icon
            name="search"
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-tertiary)',
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: 36, background: 'var(--bg-subtle)', border: 'none', height: 44 }}
            placeholder="Ticker or company…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search instruments"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 30,
                height: 30,
                border: 'none',
                background: 'transparent',
                color: 'var(--text-tertiary)',
                cursor: 'pointer',
              }}
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
        <div
          style={{ display: 'flex', gap: 6, marginTop: 12, overflowX: 'auto', paddingBottom: 2 }}
        >
          {FILTERS.map((f) => (
            <span
              key={f}
              className={`chip${filter === f ? ' active' : ''}`}
              style={{ flexShrink: 0 }}
              onClick={() => setFilter(f)}
            >
              {f}
            </span>
          ))}
        </div>
      </div>
      <div style={{ padding: '6px 18px 16px' }}>
        <div
          style={{
            fontSize: 'var(--fs-2)',
            color: 'var(--text-tertiary)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            fontWeight: 600,
            padding: '8px 0',
          }}
        >
          {heading}
        </div>
        {all.length === 0 ? (
          <div style={{ padding: '48px 0', textAlign: 'center' }}>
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
            <div style={{ fontWeight: 600 }}>No matches</div>
            <div style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)', marginTop: 4 }}>
              Try a different ticker or name.
            </div>
          </div>
        ) : (
          all.map((s) => (
            <button
              key={s.t}
              type="button"
              onClick={() => navigate(`/stock/${s.t}`)}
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
              <StockLogo ticker={s.t} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 600, fontSize: 'var(--fs-4)', color: 'var(--text)' }}>
                    {s.t}
                  </span>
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
                  {s.n}
                </div>
              </div>
              <Sparkline values={SAMPLE.spark(s.seed)} width={48} height={22} direction={s.ch} />
              <div style={{ textAlign: 'right' }}>
                <div
                  className="ds-mono"
                  style={{ fontSize: 'var(--fs-4)', fontWeight: 600, color: 'var(--text)' }}
                >
                  $
                  {s.last.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <Delta value={s.ch} pct />
              </div>
            </button>
          ))
        )}
      </div>
    </>
  );
}
