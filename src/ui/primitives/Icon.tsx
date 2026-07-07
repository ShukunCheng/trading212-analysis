import type { CSSProperties } from 'react';

// Line iconset drawn at 16px in currentColor. Ported verbatim from the design's
// primitives.jsx.
const PATHS: Record<string, string> = {
  search: 'M11 11l4 4 M7 12.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z',
  plus: 'M8 3v10 M3 8h10',
  minus: 'M3 8h10',
  close: 'M3.5 3.5l9 9 M12.5 3.5l-9 9',
  check: 'M3 8.5l3.2 3 6.3-6',
  chevr: 'M5 3l5 5-5 5',
  chevl: 'M11 3L6 8l5 5',
  chevd: 'M3 5.5l5 5 5-5',
  chevu: 'M3 10.5l5-5 5 5',
  bell: 'M4 11.5h8 M5 11.5V8a3 3 0 0 1 6 0v3.5 M7 13.5a1 1 0 0 0 2 0',
  star: 'M8 2.5l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z',
  pie: 'M8 8V2a6 6 0 1 1-6 6h6z',
  trend: 'M2 12l4-4 3 3 5-6 M10 5h3v3',
  wallet: 'M2.5 5.5h11v8h-11z M2.5 7.5h11 M11 10h1.5',
  home: 'M2.5 7.5L8 3l5.5 4.5v6h-11z',
  user: 'M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M3 13.5a5 5 0 0 1 10 0',
  settings:
    'M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M8 1.5l1 1.5h2l-1 2 1.5 1-1.5 1 1 2H9L8 14.5 7 13H5l1-2L4.5 10 6 9 5 7h2z',
  grid: 'M2.5 2.5h4v4h-4z M9.5 2.5h4v4h-4z M2.5 9.5h4v4h-4z M9.5 9.5h4v4h-4z',
  info: 'M8 7v4 M8 5h.01 M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  warn: 'M8 6v3 M8 11h.01 M1.5 13.5h13L8 2z',
  error: 'M5 5l6 6 M11 5l-6 6 M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  success: 'M5 8l2 2 4-4 M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  refresh: 'M13 7a5 5 0 1 0-1.5 4 M13 3v4h-4',
  download: 'M8 2v8 M5 7l3 3 3-3 M3 13.5h10',
  filter: 'M2.5 3.5h11 M5 7.5h6 M7 11.5h2',
  sort: 'M5 3v10 M3 11l2 2 2-2 M11 13V3 M9 5l2-2 2 2',
  more: 'M4 8h.01 M8 8h.01 M12 8h.01',
  moon: 'M12.5 9.5a5 5 0 1 1-6-6 4 4 0 0 0 6 6z',
  sun: 'M8 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M8 1.5v1 M8 13.5v1 M2 8h1 M13 8h1 M3.5 3.5l.7.7 M11.8 11.8l.7.7 M3.5 12.5l.7-.7 M11.8 4.2l.7-.7',
  eye: 'M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  lock: 'M4 7V5a4 4 0 0 1 8 0v2 M3 7.5h10v6h-10z',
  clock: 'M8 4v4l2.5 1.5 M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  arrowup: 'M8 13V3 M4 7l4-4 4 4',
  arrowdown: 'M8 3v10 M4 9l4 4 4-4',
  arrowright: 'M3 8h10 M9 4l4 4-4 4',
  arrowleft: 'M13 8H3 M7 4L3 8l4 4',
  dollar: 'M11 4.5H6.5a2 2 0 0 0 0 4h3a2 2 0 0 1 0 4H4 M8 2v12',
  news: 'M3 3h7v10H3z M10 6h3v7h-3z M5 6h3 M5 9h3',
  portfolio: 'M2.5 12.5L7 8l2 2 5-5 M14 5h-3 M14 5v3',
  candle: 'M5 3v10 M11 3v10 M3 6h4v6H3z M9 4h4v8H9z',
  drag: 'M5 4h.01 M5 8h.01 M5 12h.01 M11 4h.01 M11 8h.01 M11 12h.01',
  target: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M8 8h.01',
  book: 'M8 4v9 M3 4h10v9c-2 0-3.5.5-5 1.5C6.5 13.5 5 13 3 13z',
};

export interface IconProps {
  name: string;
  size?: number;
  stroke?: number;
  style?: CSSProperties;
}

export function Icon({ name, size = 16, stroke = 1.6, style }: IconProps) {
  const d = PATHS[name];
  if (d === undefined) {
    return null;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
