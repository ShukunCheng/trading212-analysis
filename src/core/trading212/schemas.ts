import { z } from 'zod';

// Trading212 response schemas (validated at the boundary). The API returns more
// fields than we use; zod strips unknown keys by default.

export const T212CashSchema = z.object({
  free: z.number(),
  total: z.number(),
  invested: z.number().optional(),
  ppl: z.number().optional(),
});
export type T212Cash = z.infer<typeof T212CashSchema>;

export const T212PositionSchema = z.object({
  ticker: z.string(),
  quantity: z.number(),
  averagePrice: z.number(),
  currentPrice: z.number(),
  ppl: z.number(),
});
export type T212Position = z.infer<typeof T212PositionSchema>;

export const T212PortfolioSchema = z.array(T212PositionSchema);
