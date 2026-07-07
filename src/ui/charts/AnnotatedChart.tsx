import { Fragment, useId, useMemo, useState } from 'react';
import type { Trade } from '../../core/market/schemas';
import { chartDomain, priceSeries } from '../../core/market/series';
import { computePosition } from '../../core/portfolio/position';

// Annotated price chart: line/candle modes, avg-cost + break-even reference
// lines, and buy/sell trade markers with tooltips. Ported from the design's
// stock-detail.jsx; visual output is unchanged.

const AVG_COLOR = '#8A939F'; // your real average — neutral gray
const EFF_COLOR = '#6E56CF'; // effective break-even — violet

interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
  mid: number;
}

function RefLine(props: {
  y: number;
  x1: number;
  x2: number;
  color: string;
  price: number;
  label: string;
  dy: number;
}) {
  const { y, x1, x2, color, price, label, dy } = props;
  return (
    <g>
      <line
        x1={x1}
        x2={x2}
        y1={y}
        y2={y}
        stroke={color}
        strokeWidth="1.25"
        strokeDasharray="5 4"
        opacity="0.9"
      />
      <g transform={`translate(${x2 + 5}, ${y + dy})`}>
        <text
          x="0"
          y="-1"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="var(--font-mono)"
          fill={color}
        >
          ${price.toFixed(2)}
        </text>
        <text x="0" y="11" fontSize="8.5" fontFamily="var(--font-sans)" fill="var(--text-tertiary)">
          {label}
        </text>
      </g>
    </g>
  );
}

export interface AnnotatedChartProps {
  seed: number;
  last: number;
  ch: number;
  trades: readonly Trade[];
  width?: number;
  height?: number;
  mode?: 'line' | 'candle';
  /** Live close prices (e.g. from Alpaca); falls back to a synthetic series. */
  values?: number[] | undefined;
}

export function AnnotatedChart({
  seed,
  last,
  ch,
  trades,
  width = 760,
  height = 320,
  mode = 'line',
  values: liveValues,
}: AnnotatedChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [mk, setMk] = useState<number | null>(null);
  const rawId = useId();
  const gid = `ac${rawId.replace(/:/g, '')}`;

  const values = useMemo(
    () => (liveValues && liveValues.length > 1 ? liveValues : priceSeries(seed, last)),
    [liveValues, seed, last],
  );
  const pos = useMemo(() => computePosition(trades), [trades]);
  const hasPos = pos.shares > 0;
  const showEff = hasPos && Math.abs(pos.effAvg - pos.avg) / pos.avg > 0.002;

  const candles = useMemo<Candle[]>(() => {
    const step = 3;
    const out: Candle[] = [];
    for (let i = 0; i < values.length; i += step) {
      const slice = values.slice(i, i + step);
      if (slice.length === 0) continue;
      const o = slice[0] ?? 0;
      const c = slice[slice.length - 1] ?? o;
      out.push({
        o,
        c,
        h: Math.max(...slice),
        l: Math.min(...slice),
        mid: i + slice.length / 2 - 0.5,
      });
    }
    return out;
  }, [values]);

  const pad = { l: 8, r: 64, t: 18, b: 24 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;

  const { yMin, yMax } = chartDomain(values, trades);
  const range = yMax - yMin || 1;
  const X = (i: number) => pad.l + (i / Math.max(1, values.length - 1)) * innerW;
  const Y = (v: number) => pad.t + innerH * (1 - (v - yMin) / range);
  const avgVisible = hasPos && pos.avg >= yMin && pos.avg <= yMax;
  const effVisible = showEff && pos.effAvg >= yMin && pos.effAvg <= yMax;

  const linePath = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${X(values.length - 1)} ${pad.t + innerH} L ${X(0)} ${pad.t + innerH} Z`;
  const stroke = ch >= 0 ? 'var(--up)' : 'var(--down)';
  const cwHalf = (innerW / Math.max(1, values.length)) * 1.1;
  const cStep = values.length / Math.max(1, candles.length);

  const hoverVal = hover != null ? (values[hover] ?? null) : null;
  const candleIdx =
    hover != null ? Math.min(candles.length - 1, Math.floor(hover / cStep)) : candles.length - 1;
  const hoveredCandle: Candle | null = mode === 'candle' ? (candles[candleIdx] ?? null) : null;
  const mkTrade = mk != null ? (trades[mk] ?? null) : null;

  // Avoid label overlap when the two reference lines sit close together.
  const effDy =
    avgVisible && effVisible && Math.abs(Y(pos.effAvg) - Y(pos.avg)) < 16
      ? pos.effAvg > pos.avg
        ? -9
        : 9
      : 0;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const idx = Math.round(((x - pad.l) / innerW) * (values.length - 1));
    setHover(Math.max(0, Math.min(values.length - 1, idx)));
  };

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', cursor: 'crosshair' }}
      onMouseMove={onMove}
      onMouseLeave={() => setHover(null)}
      role="img"
      aria-label="Price history with your trades"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.2" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line
          key={t}
          x1={pad.l}
          x2={pad.l + innerW}
          y1={pad.t + t * innerH}
          y2={pad.t + t * innerH}
          stroke="var(--divider)"
          strokeDasharray="2 3"
        />
      ))}

      <path d={areaPath} fill={`url(#${gid})`} opacity={mode === 'candle' ? 0 : 1} />
      {mode === 'line' ? (
        <path d={linePath} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round" />
      ) : (
        candles.map((c) => {
          const cx = X(c.mid);
          const up = c.c >= c.o;
          const col = up ? 'var(--up)' : 'var(--down)';
          const top = Math.min(Y(c.o), Y(c.c));
          const bh = Math.max(1.5, Math.abs(Y(c.c) - Y(c.o)));
          return (
            <g key={c.mid}>
              <line x1={cx} x2={cx} y1={Y(c.h)} y2={Y(c.l)} stroke={col} strokeWidth="1" />
              <rect x={cx - cwHalf} y={top} width={cwHalf * 2} height={bh} fill={col} rx="0.5" />
            </g>
          );
        })
      )}

      {avgVisible && (
        <RefLine
          y={Y(pos.avg)}
          x1={pad.l}
          x2={pad.l + innerW}
          color={AVG_COLOR}
          price={pos.avg}
          label="avg cost"
          dy={-effDy}
        />
      )}
      {effVisible && (
        <RefLine
          y={Y(pos.effAvg)}
          x1={pad.l}
          x2={pad.l + innerW}
          color={EFF_COLOR}
          price={pos.effAvg}
          label="break-even"
          dy={effDy}
        />
      )}

      {trades.map((tr, i) => {
        const cx = X(tr.pos * (values.length - 1));
        const cy = Y(tr.price);
        const isBuy = tr.type === 'BUY';
        const c = isBuy ? 'var(--up)' : 'var(--down)';
        const active = mk === i;
        return (
          <g
            key={`${tr.type}-${tr.pos}`}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setMk(i)}
            onMouseLeave={() => setMk((m) => (m === i ? null : m))}
          >
            <line
              x1={cx}
              x2={cx}
              y1={cy}
              y2={pad.t + innerH}
              stroke={c}
              strokeWidth="1"
              opacity="0.22"
            />
            {active && (
              <circle
                cx={cx}
                cy={cy}
                r="10"
                fill="none"
                stroke={c}
                strokeWidth="1.5"
                opacity="0.4"
              />
            )}
            <circle
              cx={cx}
              cy={cy}
              r={active ? 7.5 : 6.5}
              fill="var(--surface)"
              stroke={c}
              strokeWidth="2.5"
            />
            <text
              x={cx}
              y={cy + 3.2}
              textAnchor="middle"
              fontSize="9"
              fontWeight="800"
              fill={c}
              fontFamily="var(--font-sans)"
              style={{ pointerEvents: 'none' }}
            >
              {isBuy ? 'B' : 'S'}
            </text>
            <circle cx={cx} cy={cy} r="13" fill="transparent" />
          </g>
        );
      })}

      {mkTrade &&
        (() => {
          const isBuy = mkTrade.type === 'BUY';
          const cx = X(mkTrade.pos * (values.length - 1));
          const cy = Y(mkTrade.price);
          const w = 158;
          const h = 36;
          const tx = Math.min(Math.max(cx, pad.l + w / 2), pad.l + innerW - w / 2);
          const below = cy - h - 12 < pad.t;
          const ty = below ? cy + h + 12 : cy - 12;
          const total = mkTrade.price * mkTrade.shares;
          return (
            <g transform={`translate(${tx}, ${ty})`} style={{ pointerEvents: 'none' }}>
              <rect x={-w / 2} y={-h} width={w} height={h} rx="7" fill="var(--text)" />
              <text
                x={0}
                y={-h + 14}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="var(--bg)"
                fontFamily="var(--font-sans)"
              >
                <tspan fill={isBuy ? 'var(--up)' : 'var(--down)'}>
                  {isBuy ? 'Bought' : 'Sold'}
                </tspan>{' '}
                {mkTrade.shares} {mkTrade.shares === 1 ? 'share' : 'shares'}
              </text>
              <text
                x={0}
                y={-h + 27}
                textAnchor="middle"
                fontSize="10"
                fill="var(--bg)"
                fontFamily="var(--font-mono)"
                opacity="0.85"
              >
                @ ${mkTrade.price.toFixed(2)} · $
                {total.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </text>
            </g>
          );
        })()}

      {mode === 'candle' && hoveredCandle && (
        <text
          x={pad.l + 2}
          y={pad.t - 5}
          fontSize="10.5"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {(
            [
              ['O', hoveredCandle.o],
              ['H', hoveredCandle.h],
              ['L', hoveredCandle.l],
              ['C', hoveredCandle.c],
            ] as const
          ).map(([k, v], i) => (
            <Fragment key={k}>
              <tspan dx={i ? 10 : 0} fill="var(--text-tertiary)">
                {k}
              </tspan>
              <tspan
                dx={3}
                fill={
                  k === 'C'
                    ? hoveredCandle.c >= hoveredCandle.o
                      ? 'var(--up)'
                      : 'var(--down)'
                    : 'var(--text)'
                }
              >
                {v.toFixed(2)}
              </tspan>
            </Fragment>
          ))}
        </text>
      )}

      {hoverVal != null && mode === 'line' && hover != null && (
        <g>
          <line
            x1={X(hover)}
            x2={X(hover)}
            y1={pad.t}
            y2={pad.t + innerH}
            stroke="var(--border-strong)"
            strokeDasharray="3 3"
          />
          <circle
            cx={X(hover)}
            cy={Y(hoverVal)}
            r="4.5"
            fill="var(--surface)"
            stroke={stroke}
            strokeWidth="2"
          />
          <g
            transform={`translate(${Math.min(Math.max(X(hover), 34), pad.l + innerW - 34)}, ${Math.max(Y(hoverVal) - 28, 10)})`}
          >
            <rect x="-34" y="-12" width="68" height="21" rx="5" fill="var(--text)" />
            <text
              x="0"
              y="2.5"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
              fill="var(--bg)"
            >
              ${hoverVal.toFixed(2)}
            </text>
          </g>
        </g>
      )}

      {hover != null && mode === 'candle' && hoveredCandle && (
        <g>
          <rect
            x={X(hoveredCandle.mid) - cwHalf - 2.5}
            y={pad.t}
            width={(cwHalf + 2.5) * 2}
            height={innerH}
            fill="var(--text)"
            opacity="0.05"
          />
          <line
            x1={X(hoveredCandle.mid)}
            x2={X(hoveredCandle.mid)}
            y1={pad.t}
            y2={pad.t + innerH}
            stroke="var(--border-strong)"
            strokeDasharray="3 3"
            opacity="0.6"
          />
        </g>
      )}
    </svg>
  );
}
