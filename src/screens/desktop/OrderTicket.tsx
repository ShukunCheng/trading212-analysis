import { useEffect, useState } from 'react';
import { fmtMoney } from '../../core/format';
import type { UniverseItem } from '../../core/market/schemas';
import { usePortfolio } from '../../data/usePortfolio';
import { Icon } from '../../ui/primitives/Icon';

const TYPES = ['Market', 'Limit', 'Stop'] as const;
type OrderType = (typeof TYPES)[number];

// Inline buy/sell ticket. Ported from the design's stock-detail.jsx OrderTicket.
// Placing an order is a local mock — this tool is read-only / analysis-first.
export function OrderTicket({ stock }: { stock: UniverseItem }) {
  const { portfolio } = usePortfolio();
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [type, setType] = useState<OrderType>('Market');
  const [qty, setQty] = useState(5);
  const [done, setDone] = useState(false);
  const est = qty * stock.last;

  useEffect(() => {
    setDone(false);
  }, []);

  if (done) {
    return (
      <div className="card" style={{ padding: 22, textAlign: 'center' }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            margin: '4px auto 12px',
            background: side === 'buy' ? 'var(--up-bg)' : 'var(--down-bg)',
            color: side === 'buy' ? 'var(--up)' : 'var(--down)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="success" size={26} />
        </div>
        <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)' }}>Order placed</div>
        <div style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)', marginTop: 4 }}>
          {side === 'buy' ? 'Bought' : 'Sold'} {qty} {stock.t} at market · {fmtMoney(est, 2)}
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ marginTop: 16 }}
          onClick={() => setDone(false)}
        >
          Place another
        </button>
      </div>
    );
  }

  return (
    <div
      className="card"
      style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)' }}>Trade {stock.t}</div>

      <div
        style={{
          display: 'flex',
          background: 'var(--bg-subtle)',
          borderRadius: 'var(--r-md)',
          padding: 3,
        }}
      >
        {(['buy', 'sell'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSide(s)}
            style={{
              flex: 1,
              padding: '9px 0',
              border: 'none',
              borderRadius: 'var(--r-sm)',
              fontWeight: 600,
              fontSize: 'var(--fs-3)',
              textTransform: 'capitalize',
              cursor: 'pointer',
              transition: 'background .15s',
              background: side === s ? (s === 'buy' ? 'var(--up)' : 'var(--down)') : 'transparent',
              color: side === s ? '#fff' : 'var(--text-secondary)',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <div>
        <div
          style={{
            fontSize: 'var(--fs-2)',
            color: 'var(--text-secondary)',
            display: 'block',
            marginBottom: 6,
          }}
        >
          Order type
        </div>
        <div className="tabs" style={{ display: 'flex', width: '100%' }}>
          {TYPES.map((o) => (
            <div
              key={o}
              className={`tab ${type === o ? 'active' : ''}`}
              onClick={() => setType(o)}
              style={{ flex: 1, textAlign: 'center' }}
            >
              {o}
            </div>
          ))}
        </div>
      </div>

      {type !== 'Market' && (
        <div>
          <div
            style={{
              fontSize: 'var(--fs-2)',
              color: 'var(--text-secondary)',
              display: 'block',
              marginBottom: 6,
            }}
          >
            {type} price
          </div>
          <div
            style={{
              display: 'flex',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--r-md)',
              overflow: 'hidden',
            }}
          >
            <span
              style={{
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--text-tertiary)',
                borderRight: '1px solid var(--border)',
              }}
            >
              $
            </span>
            <input
              className="input"
              style={{ border: 'none', borderRadius: 0 }}
              defaultValue={stock.last.toFixed(2)}
              aria-label={`${type} price`}
            />
          </div>
        </div>
      )}

      <div>
        <div
          style={{
            fontSize: 'var(--fs-2)',
            color: 'var(--text-secondary)',
            display: 'block',
            marginBottom: 6,
          }}
        >
          Quantity (shares)
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--r-md)',
            overflow: 'hidden',
            background: 'var(--bg)',
          }}
        >
          <button
            type="button"
            className="btn btn-ghost"
            style={{ borderRadius: 0, width: 40, padding: 0 }}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease"
          >
            <Icon name="minus" />
          </button>
          <input
            className="input"
            style={{
              border: 'none',
              borderRadius: 0,
              textAlign: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--fs-5)',
            }}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number.parseInt(e.target.value, 10) || 1))}
            aria-label="Quantity"
          />
          <button
            type="button"
            className="btn btn-ghost"
            style={{ borderRadius: 0, width: 40, padding: 0 }}
            onClick={() => setQty((q) => q + 1)}
            aria-label="Increase"
          >
            <Icon name="plus" />
          </button>
        </div>
      </div>

      <div
        style={{
          background: 'var(--bg-subtle)',
          padding: 12,
          borderRadius: 'var(--r-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          fontSize: 'var(--fs-3)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Market price</span>
          <span className="ds-mono">${stock.last.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            Estimated {side === 'buy' ? 'cost' : 'proceeds'}
          </span>
          <span className="ds-mono" style={{ fontWeight: 600 }}>
            {fmtMoney(est, 2)}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 'var(--fs-2)',
            color: 'var(--text-tertiary)',
          }}
        >
          <span>Available cash</span>
          <span className="ds-mono">{fmtMoney(portfolio.cash, 2)}</span>
        </div>
      </div>

      <button
        type="button"
        className={`btn btn-lg ${side === 'buy' ? 'btn-up' : 'btn-down'}`}
        style={{ width: '100%' }}
        onClick={() => setDone(true)}
      >
        {side === 'buy' ? 'Buy' : 'Sell'} {qty} {stock.t}
      </button>
    </div>
  );
}
