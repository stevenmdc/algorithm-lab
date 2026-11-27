import {
  finish,
  phases,
  pools,
  quotas,
  type EventData,
  type RandomInt,
} from "./types.ts";

export function partialShuffle(
  values: readonly number[],
  count: number,
  rng: RandomInt,
  onSwap?: (from: number, to: number, order: readonly number[]) => void,
) {
  const order = values.slice();
  for (let i = 0; i < count; i++) {
    const j = i + rng(order.length - i);
    [order[i], order[j]] = [order[j], order[i]];
    onSwap?.(i, j, order.slice());
  }
  return order.slice(0, count);
}

export function fisherYates(rng: RandomInt) {
  const events: EventData[] = [];
  const result = { numbers: [] as number[], stars: [] as number[] };
  for (const pool of phases) {
    events.push(
      { type: "phase", pool },
      { type: "init", pool, candidates: pools[pool].slice() },
    );
    result[pool] = partialShuffle(
      pools[pool],
      quotas[pool],
      rng,
      (from, to, order) => {
        events.push(
          { type: "focus", pool, candidates: [order[to], order[from]] },
          { type: "swap", pool, from, to, order },
          { type: "select", pool, value: order[from], slot: from },
        );
      },
    );
  }
  return finish(events, result);
}
