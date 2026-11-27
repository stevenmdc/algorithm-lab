import {
  finish,
  phases,
  pools,
  quotas,
  type EventData,
  type RandomInt,
  type Split,
} from "./types.ts";

export function partition(
  pool: readonly number[],
  rng: RandomInt,
  visit: (step: Split) => void,
): number {
  if (pool.length === 1) return pool[0];
  const middle = Math.ceil(pool.length / 2);
  const left = pool.slice(0, middle);
  const right = pool.slice(middle);
  const chosen = rng(pool.length) < middle ? "left" : "right";
  visit({ left, right, chosen });
  return partition(chosen === "left" ? left : right, rng, visit);
}

export function divideConquer(rng: RandomInt) {
  const events: EventData[] = [];
  const result = { numbers: [] as number[], stars: [] as number[] };
  for (const pool of phases) {
    events.push({ type: "phase", pool });
    let remaining = pools[pool];
    for (let slot = 0; slot < quotas[pool]; slot++) {
      events.push({ type: "init", pool, candidates: remaining });
      const value = partition(remaining, rng, (step) =>
        events.push({ type: "split", pool, ...step }),
      );
      events.push(
        { type: "focus", pool, candidates: [value] },
        { type: "select", pool, value, slot },
      );
      result[pool].push(value);
      remaining = remaining.filter((item) => item !== value);
    }
  }
  return finish(events, result);
}
