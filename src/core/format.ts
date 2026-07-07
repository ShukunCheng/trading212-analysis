// Pure number formatting helpers (DOM-free). Ported from the design's primitives.jsx.

export function fmtMoney(n: number, dp = 2): string {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
}

export function fmtPct(n: number, dp = 2): string {
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(dp)}%`;
}

export function fmtNum(n: number, dp = 2): string {
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
}

/** Compact volume/large-number formatting (e.g. 54.2M). Null → "—". */
export function fmtVolume(n: number | null | undefined): string {
  if (n == null) {
    return '—';
  }
  if (n >= 1e9) {
    return `${(n / 1e9).toFixed(1)}B`;
  }
  if (n >= 1e6) {
    return `${(n / 1e6).toFixed(1)}M`;
  }
  if (n >= 1e3) {
    return `${(n / 1e3).toFixed(1)}K`;
  }
  return `${n}`;
}
