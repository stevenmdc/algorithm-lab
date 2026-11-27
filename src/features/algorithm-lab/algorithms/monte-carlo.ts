import { partialShuffle } from "./fisher-yates.ts";
import {
  finish,
  phases,
  pools,
  quotas,
  type Draw,
  type EventData,
  type RandomInt,
} from "./types.ts";

export const simulations = 512;

export function monteCarlo(rng: RandomInt) {
  const events: EventData[] = [
    { type: "init", pool: "numbers", candidates: pools.numbers.slice() },
  ];
  const selected = rng(simulations);
  const counts = {
    numbers: Array<number>(50).fill(0),
    stars: Array<number>(12).fill(0),
  };
  let result: Draw = { numbers: [], stars: [] };
  for (let i = 0; i < simulations; i++) {
    const sample = {
      numbers: partialShuffle(pools.numbers, quotas.numbers, rng),
      stars: partialShuffle(pools.stars, quotas.stars, rng),
    };
    for (const pool of phases) {
      for (const value of sample[pool]) counts[pool][value - 1]++;
    }
    if (i === selected) result = sample;
    if ((i + 1) % 64 === 0)
      events.push({
        type: "batch",
        processed: i + 1,
        total: simulations,
        numberCounts: counts.numbers.slice(),
        starCounts: counts.stars.slice(),
      });
  }
  for (const pool of phases) {
    events.push({ type: "phase", pool });
    result[pool].forEach((value, slot) =>
      events.push(
        { type: "focus", pool, candidates: [value] },
        { type: "select", pool, value, slot },
      ),
    );
  }
  return finish(events, result);
}
