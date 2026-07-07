import { type MouseEvent, useId, useState } from 'react';
import { fmtMoney } from '../../core/format';

const RATIOS = [0, 0.25, 0.5, 0.75, 1] as const;

export interface HoverLineChartProps {
  values: number[];
  labels?: string[];
  width?: number;
  height?: number;
  showGrid?: boolean;
  showAxis?: boolean;
  accent?: string;
  money?: boolean;
}

// Interactive line chart — crosshair + tooltip follow the pointer, snapping to
// the nearest data point. Ported from the design's primitives.jsx.
export function HoverLineChart({
  values,
  labels,
  width = 600,
  height = 240,
  showGrid = true,
  showAxis = true,
  accent = 'var(--accent)',
  money = false,
}: HoverLineChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: money ? 52 : 36, r: 12, t: 16, b: 22 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padR = (max - min) * 0.1 || 1;
  const yMin = min - padR;
  const yMax = max + padR;
  const range = yMax - yMin || 1;
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const X = (i: number) => pad.l + (i / Math.max(1, values.length - 1)) * innerW;
  const Y = (v: number) => pad.t + innerH * (1 - (v - yMin) / range);
  const linePath = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${X(i).toFixed(2)} ${Y(v).toFixed(2)}`)
    .join(' ');
  const areaPath = `${linePath} L ${X(values.length - 1)} ${pad.t + innerH} L ${X(0)} ${pad.t + innerH} Z`;
  const rawId = useId();
  const gradId = `hlg${rawId.replace(/:/g, '')}`;
  const isUp = (values[values.length - 1] ?? 0) >= (values[0] ?? 0);
  const stroke = accent === 'auto' ? (isUp ? 'var(--up)' : 'var(--down)') : accent;
  const fmtV = (v: number) =>
    money ? (v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}`) : v.toFixed(0);
  const fmtTip = (v: number) => (money ? fmtMoney(v, 2) : v.toFixed(2));

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const idx = Math.round(((x - pad.l) / innerW) * (values.length - 1));
    setHover(Math.max(0, Math.min(values.length - 1, idx)));
  };

  const hv = hover != null ? (values[hover] ?? null) : null;
  const hl = hover != null && labels ? (labels[hover] ?? null) : null;
  const tipW = labels ? 92 : 76;

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', cursor: 'crosshair' }}
      onMouseMove={onMove}
      onMouseLeave={() => setHover(null)}
      role="img"
      aria-label="Portfolio value over time"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showGrid &&
        RATIOS.map((t) => (
          <line
            key={t}
            x1={pad.l}
            x2={width - pad.r}
            y1={pad.t + t * innerH}
            y2={pad.t + t * innerH}
            stroke="var(--divider)"
            strokeDasharray={t === 1 ? '0' : '2 3'}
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
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
      {hover != null && hv != null && (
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
            cy={Y(hv)}
            r="5"
            fill="var(--surface)"
            stroke={stroke}
            strokeWidth="2"
          />
          <g
            transform={`translate(${Math.min(Math.max(X(hover), pad.l + tipW / 2), width - pad.r - tipW / 2)}, ${Math.max(
              Y(hv) - (labels ? 38 : 28),
              4,
            )})`}
          >
            <rect
              x={-tipW / 2}
              y={labels ? -16 : -13}
              width={tipW}
              height={labels ? 32 : 22}
              rx="6"
              fill="var(--text)"
            />
            <text
              x="0"
              y={labels ? -2 : 2}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
              fill="var(--bg)"
            >
              {fmtTip(hv)}
            </text>
            {hl && (
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fontSize="9"
                fontFamily="var(--font-sans)"
                fill="var(--bg)"
                opacity="0.7"
              >
                {hl}
              </text>
            )}
          </g>
        </g>
      )}
    </svg>
  );
}
