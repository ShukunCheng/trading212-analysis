import { useState } from 'react';
import { fmtMoney } from '../../core/format';
import type { UniverseItem } from '../../core/market/schemas';
import { usePortfolio } from '../../data/usePortfolio';
import { Icon } from '../../ui/primitives/Icon';

export interface OrderSheetProps {
  stock: UniverseItem;
  initialSide: 'buy' | 'sell';
  onClose: () => void;
}

// Bottom-sheet order ticket. Ported from the design's mobile-detail.jsx
// MobileOrderSheet. (Placing an order is a local mock until live trading is
// explicitly out of scope — this tool is read-only / analysis-first.)
export function OrderSheet({ stock, initialSide, onClose }: OrderSheetProps) {
  const { portfolio } = usePortfolio();
  const [side, setSide] = useState<'buy' | 'sell'>(initialSide);
  const [qty, setQty] = useState(5);
  const [done, setDone] = useState(false);
  const est = qty * stock.last;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface)',
          borderRadius: 'var(--r-xl) var(--r-xl) 0 0',
          padding: '10px 18px 20px',
          animation: 'sheetUp .22s cubic-bezier(.3,.7,.3,1)',
        }}
      >
        <div
          style={{
            width: 36,
            height: 4,
            borderRadius: 2,
            background: 'var(--border-strong)',
            margin: '0 auto 14px',
          }}
        />
        {done ? (
          <div style={{ textAlign: 'center', padding: '12px 0 8px' }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                margin: '0 auto 12px',
                background: side === 'buy' ? 'var(--up-bg)' : 'var(--down-bg)',
                color: side === 'buy' ? 'var(--up)' : 'var(--down)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="success" size={28} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)' }}>Order placed</div>
            <div style={{ fontSize: 'var(--fs-3)', color: 'var(--text-secondary)', marginTop: 4 }}>
              {side === 'buy' ? 'Bought' : 'Sold'} {qty} {stock.t} · {fmtMoney(est, 2)}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 18 }}
              onClick={onClose}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div style={{ fontWeight: 600, fontSize: 'var(--fs-5)', marginBottom: 14 }}>
              Trade {stock.t}
            </div>
            <div
              style={{
                display: 'flex',
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--r-md)',
                padding: 3,
                marginBottom: 16,
              }}
            >
              {(['buy', 'sell'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSide(s)}
                  style={{
                    flex: 1,
                    padding: '10px 0',
                    border: 'none',
                    borderRadius: 'var(--r-sm)',
                    fontWeight: 600,
                    fontSize: 'var(--fs-3)',
                    textTransform: 'capitalize',
                    cursor: 'pointer',
                    background:
                      side === s ? (s === 'buy' ? 'var(--up)' : 'var(--down)') : 'transparent',
                    color: side === s ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div style={{ textAlign: 'center', padding: '6px 0 14px' }}>
              <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)' }}>Quantity</div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 18,
                  marginTop: 6,
                }}
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="minus" />
                </button>
                <div
                  className="ds-mono"
                  style={{ fontSize: 'var(--fs-8)', fontWeight: 700, minWidth: 60 }}
                >
                  {qty}
                </div>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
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
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Market price</span>
                <span className="ds-mono">${stock.last.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                <span>Estimated {side === 'buy' ? 'cost' : 'proceeds'}</span>
                <span className="ds-mono">{fmtMoney(est, 2)}</span>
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
              {side === 'buy' ? 'Buy' : 'Sell'} {qty} {stock.t} · {fmtMoney(est, 2)}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
