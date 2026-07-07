import { fmtMoney, fmtNum, fmtPct } from '../../core/format';
import { Icon } from './Icon';

export interface DeltaProps {
  value: number;
  pct?: boolean;
  money?: boolean;
  dp?: number;
}

// Delta pill with directional arrow. Ported from the design's primitives.jsx.
export function Delta({ value, pct = false, money = false, dp = 2 }: DeltaProps) {
  const isUp = value > 0;
  const isDown = value < 0;
  const cls = isUp ? 'delta-up' : isDown ? 'delta-down' : 'delta-flat';
  const txt = money ? fmtMoney(value, dp) : pct ? fmtPct(value, dp) : fmtNum(value, dp);
  return (
    <span className={`delta ${cls}`}>
      {isUp && <Icon name="arrowup" size={11} stroke={2.2} />}
      {isDown && <Icon name="arrowdown" size={11} stroke={2.2} />}
      {txt}
    </span>
  );
}
