// Stock ticker logo placeholder — colored square with a mono initial.
// Ported from the design's primitives.jsx.
const COLORS = [
  '#0A84FF',
  '#5856D6',
  '#FF9500',
  '#34C759',
  '#AF52DE',
  '#FF3B30',
  '#5AC8FA',
  '#FFCC00',
  '#FF2D55',
  '#30D158',
] as const;

export interface StockLogoProps {
  ticker: string;
  size?: number;
  color?: string;
}

export function StockLogo({ ticker, size = 36, color }: StockLogoProps) {
  const hash = [...ticker].reduce((a, c) => a + c.charCodeAt(0), 0);
  const bg = color ?? COLORS[hash % COLORS.length] ?? COLORS[0];
  return (
    <div
      className="logo-stock"
      style={{ width: size, height: size, background: bg, fontSize: Math.max(11, size * 0.36) }}
    >
      {ticker.slice(0, ticker.length > 3 ? 2 : 1)}
    </div>
  );
}
