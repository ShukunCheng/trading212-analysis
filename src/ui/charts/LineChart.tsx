import { useId } from 'react';

const RATIOS = [0, 0.25, 0.5, 0.75, 1] as const;

export interface LineChartProps {
  values: number[];
  width?: number;
  height?: number;
  showGrid?: boolean;
  showAxis?: boolean;
  /** A color, or 'auto' to color by trend (up/down). */
  accent?: string;
}

// Line chart with gradient area + grid + axis. Ported from the design's primitives.jsx.
export function LineChart({
  values,
  width = 600,
  height = 240,
  showGrid = true,
  showAxis = true,
  accent = 'var(--accent)',
}: LineChartProps) {
  const pad = { l: 36, r: 12, t: 16, b: 22 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padR = (max - min) * 0.1 || 1;
  const yMin = min - padR;
  const yMax = max + padR;
  const range = yMax - yMin || 1;
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const stepX = innerW / Math.max(1, values.length - 1);
  const pts = values.map(
    (v, i) => [pad.l + i * stepX, pad.t + innerH * (1 - (v - yMin) / range)] as const,
  );
  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
    .join(' ');
  const lastPt = pts[pts.length - 1] ?? ([pad.l, pad.t] as const);
  const firstPt = pts[0] ?? lastPt;
  const areaPath = `${linePath} L ${lastPt[0]} ${pad.t + innerH} L ${firstPt[0]} ${pad.t + innerH} Z`;

  const rawId = useId();
  const gradId = `lg${rawId.replace(/:/g, '')}`;
  const isUp = (values[values.length - 1] ?? 0) >= (values[0] ?? 0);
  const stroke = accent === 'auto' ? (isUp ? 'var(--up)' : 'var(--down)') : accent;

  return (
    <svg width={width} height={height} style={{ display: 'block' }} aria-hidden="true">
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
            x={pad.l - 6}
            y={pad.t + t * innerH + 3}
            textAnchor="end"
            fontSize="10"
            fill="var(--text-tertiary)"
            fontFamily="var(--font-mono)"
          >
            {(yMax - t * range).toFixed(0)}
          </text>
        ))}
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  );
}
