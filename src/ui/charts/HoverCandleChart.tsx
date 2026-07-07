import { Fragment, type MouseEvent, useState } from 'react';

const RATIOS = [0, 0.25, 0.5, 0.75, 1] as const;

export interface HoverCandle {
  o: number;
  h: number;
  l: number;
  c: number;
  label?: string;
}

export interface HoverCandleChartProps {
  candles: HoverCandle[];
  width?: number;
  height?: number;
  showAxis?: boolean;
  money?: boolean;
}

// Interactive candlestick chart — OHLC readout + candle highlight on hover.
// Ported from the design's primitives.jsx.
export function HoverCandleChart({
  candles,
  width = 600,
  height = 240,
  showAxis = true,
  money = false,
}: HoverCandleChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: money ? 52 : 36, r: 12, t: 20, b: 22 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const min = Math.min(...candles.map((c) => c.l));
  const max = Math.max(...candles.map((c) => c.h));
  const padR = (max - min) * 0.08 || 1;
  const yMin = min - padR;
  const yMax = max + padR;
  const range = yMax - yMin || 1;
  const cw = innerW / Math.max(1, candles.length);
  const bw = Math.max(3, cw * 0.62);
  const Y = (v: number) => pad.t + innerH * (1 - (v - yMin) / range);
  const fmtV = (v: number) =>
    money ? (v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}`) : v.toFixed(0);
  const fmtR = (v: number) =>
    money ? (v >= 1000 ? `$${(v / 1000).toFixed(2)}k` : `$${v.toFixed(2)}`) : v.toFixed(2);

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width - pad.l;
    setHover(Math.max(0, Math.min(candles.length - 1, Math.floor(x / cw))));
  };
  const hc = hover != null ? candles[hover] : candles[candles.length - 1];

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', cursor: 'crosshair' }}
      onMouseMove={onMove}
      onMouseLeave={() => setHover(null)}
      role="img"
      aria-label="Portfolio candlesticks"
    >
      {RATIOS.map((t) => (
        <line
          key={t}
          x1={pad.l}
          x2={width - pad.r}
          y1={pad.t + t * innerH}
          y2={pad.t + t * innerH}
          stroke="var(--divider)"
          strokeDasharray="2 3"
        />
      ))}
      {showAxis &&
        RATIOS.map((t) => (
          <text
            key={t}
            x={pad.l - 8}
            y={pad.t + t * innerH + 3}
            textAnchor="end"
            fontSize="10"
            fill="var(--text-tertiary)"
            fontFamily="var(--font-mono)"
          >
            {fmtV(yMax - t * range)}
          </text>
        ))}
      {hc &&
        (() => {
          const up = hc.c >= hc.o;
          const col = up ? 'var(--up)' : 'var(--down)';
          const seg = [
            ['O', hc.o],
            ['H', hc.h],
            ['L', hc.l],
            ['C', hc.c],
          ] as const;
          return (
            <text
              x={pad.l + 2}
              y={pad.t - 6}
              fontSize="10.5"
              fontFamily="var(--font-mono)"
              fontWeight="600"
            >
              {seg.map(([k, v], i) => (
                <Fragment key={k}>
                  <tspan dx={i ? 9 : 0} fill="var(--text-tertiary)">
                    {k}
                  </tspan>
                  <tspan dx={3} fill={k === 'C' ? col : 'var(--text)'}>
                    {fmtR(v)}
                  </tspan>
                </Fragment>
              ))}
              {hc.label && (
                <tspan dx={12} fill="var(--text-tertiary)" fontFamily="var(--font-sans)">
                  {hc.label}
                </tspan>
              )}
            </text>
          );
        })()}
      {hover != null && (
        <rect
          x={pad.l + hover * cw}
          y={pad.t}
          width={cw}
          height={innerH}
          fill="var(--text)"
          opacity="0.05"
        />
      )}
      {candles.map((c, i) => {
        const cx = pad.l + i * cw + cw / 2;
        const up = c.c >= c.o;
        const color = up ? 'var(--up)' : 'var(--down)';
        const top = Math.min(Y(c.o), Y(c.c));
        const bh = Math.max(1.5, Math.abs(Y(c.c) - Y(c.o)));
        return (
          <g key={`${c.o}_${c.h}_${c.l}_${c.c}`}>
            <line x1={cx} x2={cx} y1={Y(c.h)} y2={Y(c.l)} stroke={color} strokeWidth="1" />
            <rect x={cx - bw / 2} y={top} width={bw} height={bh} fill={color} rx="0.5" />
          </g>
        );
      })}
    </svg>
  );
}
