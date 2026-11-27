import assert from "node:assert/strict";
import test from "node:test";
import { uniformInt } from "../algorithms/random.ts";
import { partition } from "../algorithms/divide-conquer.ts";
import { partialShuffle } from "../algorithms/fisher-yates.ts";
import { monteCarlo, simulations } from "../algorithms/monte-carlo.ts";
import { genetic, quickselect, reservoir } from "../algorithms/extensions.ts";
import { methods } from "../algorithms/registry.ts";

test("uniform integer bounds and rejection at the modulo boundary", () => {
  for (const bound of [0, -1, 2.5, NaN, Infinity, 2 ** 32 + 1]) {
    assert.throws(() => uniformInt(bound, () => 0), RangeError);
  }
  const words = [2 ** 32 - 1, 2 ** 32 - 2, 9];
  assert.equal(
    uniformInt(10, () => words.shift()),
    9,
  );
  assert.equal(words.length, 0);
  assert.equal(
    uniformInt(1, () => 99),
    0,
  );
  assert.equal(
    uniformInt(2 ** 32, () => 2 ** 32 - 1),
    2 ** 32 - 1,
  );
});

// Enumerate every random decision, retaining each path's exact probability mass.
function distribution(run) {
  const outcomes = new Map();
  function walk(prefix, mass) {
    let cursor = 0;
    let missing;
    const signal = {};
    try {
      const result = run((max) => {
        if (cursor < prefix.length) return prefix[cursor++];
        missing = max;
        throw signal;
      });
      outcomes.set(String(result), (outcomes.get(String(result)) ?? 0) + mass);
    } catch (error) {
      if (error !== signal) throw error;
      for (let i = 0; i < missing; i++) walk([...prefix, i], mass / missing);
    }
  }
  walk([], 1);
  return outcomes;
}

test("weighted partitions are uniform for singleton, even and odd pools", () => {
  for (let size = 1; size <= 7; size++) {
    const pool = Array.from({ length: size }, (_, i) => i + 1);
    const outcomes = distribution((rng) => partition(pool, rng, () => {}));
    assert.equal(outcomes.size, size);
    for (const mass of outcomes.values())
      assert.ok(Math.abs(mass - 1 / size) < 1e-12);
  }
});

test("partial shuffle admits every ordered pair with equal probability", () => {
  const outcomes = distribution((rng) => partialShuffle([1, 2, 3, 4], 2, rng));
  assert.equal(outcomes.size, 12);
  for (const mass of outcomes.values()) assert.equal(mass, 1 / 12);
});

test("Monte Carlo chooses independently and snapshots both histograms", () => {
  let call = 0;
  const trace = monteCarlo((max) => {
    if (call++ === 0) {
      assert.equal(max, simulations);
      return 9;
    }
    return Math.floor((call - 2) / 7) === 9 ? max - 1 : 0;
  });
  assert.equal(trace.result.numbers[0], 50);
  assert.equal(trace.result.stars[0], 12);
  for (const batch of trace.events.filter((e) => e.type === "batch")) {
    assert.equal(
      batch.numberCounts.reduce((a, b) => a + b),
      5 * batch.processed,
    );
    assert.equal(
      batch.starCounts.reduce((a, b) => a + b),
      2 * batch.processed,
    );
    assert.ok(batch.numberCounts[0] > batch.numberCounts[49]);
  }
});

test("Quickselect retains exactly the values below the random rank cutoff", () => {
  const trace = quickselect(() => 0);
  assert.deepEqual(trace.result.numbers, [1, 2, 3, 4, 5]);
  assert.deepEqual(trace.result.stars, [1, 2]);
  const narrowed = trace.events
    .filter((event) => event.type === "frame" && event.frame.narrowed)
    .map((event) => event.frame);
  assert.deepEqual(narrowed[0].kept, [1]);
  assert.deepEqual(narrowed[4].kept, trace.result.numbers);
  assert.equal(narrowed[4].discarded.length, 45);
});

test("Genetic crossover keeps the inherited prefix before mutating one gene", () => {
  const trace = genetic((max) => max - 1);
  const [parents, crossover, mutation] = trace.events
    .filter((event) => event.type === "frame")
    .map((event) => event.frame);
  assert.deepEqual(
    crossover.child.slice(0, crossover.cut),
    parents.parents[0].slice(0, crossover.cut),
  );
  assert.equal(
    mutation.child.filter((value, index) => value !== crossover.child[index])
      .length,
    1,
  );
  assert.deepEqual(mutation.child, trace.result.numbers);
});

test("Reservoir snapshots record replacements without mutating earlier slots", () => {
  const trace = reservoir(() => 0);
  const frames = trace.events
    .filter((event) => event.type === "frame")
    .map((event) => event.frame);
  assert.deepEqual(frames[4].slots, [1, 2, 3, 4, 5]);
  assert.equal(frames[5].replacedIndex, 0);
  assert.deepEqual(frames[5].slots, [6, 2, 3, 4, 5]);
  assert.deepEqual(trace.result.numbers, [50, 2, 3, 4, 5]);
  assert.deepEqual(trace.result.stars, [12, 2]);
});

for (const method of methods)
  test(method.label + " — 10,000 reproducible grids", (t) => {
    let seed = 42;
    const rng = (max) =>
      uniformInt(max, () => {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        return seed >>> 0;
      });
    const counts = { numbers: Array(50).fill(0), stars: Array(12).fill(0) };
    for (let i = 0; i < 10000; i++) {
      const { events, result } = method.run(rng);
      for (const [pool, size, limit] of [
        ["numbers", 5, 50],
        ["stars", 2, 12],
      ]) {
        assert.equal(result[pool].length, size);
        assert.equal(new Set(result[pool]).size, size);
        for (const value of result[pool]) {
          assert.ok(Number.isInteger(value) && value > 0 && value <= limit);
          counts[pool][value - 1]++;
        }
        const chosen = events.filter(
          (e) => e.type === "select" && e.pool === pool,
        );
        assert.deepEqual(
          chosen.map((e) => e.value),
          result[pool],
        );
        assert.deepEqual(
          chosen.map((e) => e.slot),
          Array.from({ length: size }, (_, j) => j),
        );
      }
      assert.deepEqual(events.at(-1).result, result);
      assert.ok(
        Math.abs(events.reduce((sum, e) => sum + e.durationMs, 0) - 4500) <
          1e-8,
      );
    }
    for (const [pool, frequencies] of Object.entries(counts)) {
      t.diagnostic(
        pool +
          " per 10,000: " +
          Math.min(...frequencies) +
          "–" +
          Math.max(...frequencies),
      );
    }
  });
