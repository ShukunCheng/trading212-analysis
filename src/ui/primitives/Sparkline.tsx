import { useMemo } from 'react';

type Point = readonly [number, number];

function sparkPath(
  values: number[],
  w: number,
  h: number,
  pad = 2,
): { line: string; area: string } {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const r = max - min || 1;
  const stepX = (w - pad * 2) / Math.max(1, values.length - 1);
  const pts: Point[] = values.map((v, i) => [
    pad + i * stepX,
    pad + (h - pad * 2) * (1 - (v - min) / r),
  ]);
  const line = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
    .join(' ');
  const first: Point = pts[0] ?? [pad, h - pad];
  const last: Point = pts[pts.length - 1] ?? first;
  const area = `${line} L ${last[0]} ${h - pad} L ${first[0]} ${h - pad} Z`;
  return { line, area };
}

export interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
  /** Force direction (>0 up, <=0 down); otherwise inferred from first vs last. */
  direction?: number;
}

export function Sparkline({ values, width = 80, height = 28, direction }: SparklineProps) {
  const p = useMemo(() => sparkPath(values, width, height), [values, width, height]);
  const first = values[0] ?? 0;
  const last = values[values.length - 1] ?? 0;
  const isUp = direction != null ? direction > 0 : last >= first;
  const color = isUp ? 'var(--up)' : 'var(--down)';
  return (
    <svg
      width={width}
      height={height}
      className="spark"
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      <path className="area" d={p.area} fill={color} />
      <path className="line" d={p.line} stroke={color} />
    </svg>
  );
}
