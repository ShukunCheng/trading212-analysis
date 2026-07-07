// Deterministic noise generator (Park–Miller LCG) so charts/lists are stable
// across renders. Ported from the design's primitives.jsx — algorithm unchanged
// so generated series visually match the source design.

export function rand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Sample data generators used by sparklines/charts (design parity). */
export const SAMPLE = {
  spark(seed = 1, len = 28, trend = 0.5): number[] {
    const r = rand(seed);
    const out: number[] = [];
    let v = 50;
    for (let i = 0; i < len; i++) {
      v += (r() - trend) * 6;
      out.push(v);
    }
    return out;
  },
};
