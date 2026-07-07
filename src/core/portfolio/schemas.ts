import { z } from 'zod';

// Portfolio-domain schemas (zod) with TS types derived via z.infer. Holdings
// include both the raw inputs and the reconciled/computed fields the UI reads.

export const HoldingSchema = z.object({
  t: z.string(),
  n: z.string(),
  sector: z.string(),
  shares: z.number(),
  /** Average cost (reconciled against the trade ledger when one exists). */
  avg: z.number(),
  last: z.number(),
  /** Day change %. */
  ch: z.number(),
  seed: z.number(),
  val: z.number(),
  cost: z.number(),
  pl: z.number(),
  plp: z.number(),
  realized: z.number(),
  /** Effective break-even price (cost minus realized profit, per share). */
  effAvg: z.number(),
  breakEvenPL: z.number(),
  breakEvenP: z.number(),
});
export type Holding = z.infer<typeof HoldingSchema>;

export const PortfolioSchema = z.object({
  value: z.number(),
  cash: z.number(),
  invested: z.number(),
  totalPL: z.number(),
  totalCost: z.number(),
  todayPL: z.number(),
});
export type Portfolio = z.infer<typeof PortfolioSchema>;

export const AllocationSchema = z.object({
  name: z.string(),
  pct: z.number(),
  color: z.string(),
});
export type Allocation = z.infer<typeof AllocationSchema>;

export const ActivitySchema = z.object({
  type: z.enum(['BUY', 'SELL', 'DIV', 'DEP']),
  sym: z.string().nullable(),
  sh: z.number().nullable(),
  px: z.number().nullable(),
  total: z.number(),
  when: z.string(),
});
export type Activity = z.infer<typeof ActivitySchema>;
