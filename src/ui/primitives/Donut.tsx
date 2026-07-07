// Donut chart. Ported from the design's primitives.jsx.
export interface DonutDatum {
  value: number;
  color: string;
}

export interface DonutProps {
  data: DonutDatum[];
  size?: number;
  thickness?: number;
  label?: string;
  sublabel?: string;
}

export function Donut({ data, size = 160, thickness = 22, label, sublabel }: DonutProps) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = size / 2 - thickness / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  let acc = -Math.PI / 2;
  const segments = data.map((d) => {
    const frac = d.value / total;
    const len = circumference * frac;
    const gap = circumference - len;
    const dashoffset = circumference * (-acc / (2 * Math.PI) + 0.25);
    acc += 2 * Math.PI * frac;
    return { key: `${d.color}-${d.value}`, color: d.color, len, gap, dashoffset };
  });

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--bg-subtle)"
          strokeWidth={thickness}
        />
        {segments.map((s) => (
          <circle
            key={s.key}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={thickness}
            strokeLinecap="butt"
            strokeDasharray={`${s.len} ${s.gap}`}
            strokeDashoffset={s.dashoffset}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        ))}
      </svg>
      {(label || sublabel) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {label && (
            <div
              style={{
                fontSize: 'var(--fs-7)',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
                letterSpacing: '-0.02em',
              }}
            >
              {label}
            </div>
          )}
          {sublabel && (
            <div style={{ fontSize: 'var(--fs-2)', color: 'var(--text-tertiary)', marginTop: 2 }}>
              {sublabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
