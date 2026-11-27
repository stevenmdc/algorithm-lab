import { partialShuffle } from "./fisher-yates.ts";
import {
  finish,
  phases,
  pools,
  quotas,
  type EventData,
  type RandomInt,
  type SimulationFrame,
} from "./types.ts";

type ShowFrame = (frame: SimulationFrame, focus: readonly number[]) => void;
type Select = (value: number) => void;
type Sample = (
  values: readonly number[],
  count: number,
  rng: RandomInt,
  show: ShowFrame,
  select: Select,
) => void;

function withTrace(sample: Sample) {
  return (rng: RandomInt) => {
    const events: EventData[] = [];
    const result = { numbers: [] as number[], stars: [] as number[] };
    for (const pool of phases) {
      events.push({ type: "phase", pool });
      sample(
        pools[pool],
        quotas[pool],
        rng,
        (frame, focus) => events.push({ type: "frame", frame, focus }),
        (value) => {
          events.push({
            type: "select",
            pool,
            value,
            slot: result[pool].length,
          });
          result[pool].push(value);
        },
      );
    }
    return finish(events, result);
  };
}

export const particleSwarm = withTrace((values, count, rng, show, select) => {
  for (const target of partialShuffle(values, count, rng)) {
    show({ kind: "swarm", target, settled: false }, [target]);
    show({ kind: "swarm", target, settled: true }, [target]);
    select(target);
  }
});

export const randomWalk = withTrace((values, count, rng, show, select) => {
  const remaining = values.slice();
  const directions = [-1, 1, -5, 5];
  for (let slot = 0; slot < count; slot++) {
    const nodes = remaining.slice();
    // A uniform start stays uniform under each circular translation.
    let position = rng(nodes.length);
    const path = [nodes[position]];
    show({ kind: "walk", nodes, path: path.slice() }, [nodes[position]]);
    for (let step = 0; step < 3; step++) {
      position =
        (position + directions[rng(directions.length)] + nodes.length) %
        nodes.length;
      path.push(nodes[position]);
      show({ kind: "walk", nodes, path: path.slice() }, [nodes[position]]);
    }
    select(nodes[position]);
    remaining.splice(position, 1);
  }
});

export const genetic = withTrace((values, count, rng, show, select) => {
  const first = partialShuffle(values, count, rng);
  const second = partialShuffle(values, values.length, rng);
  const parents = [first, second.slice(0, count)];
  const cut = 1 + rng(count - 1);
  const prefix = first.slice(0, cut);
  // Order crossover and mutation depend only on positions and equality.
  // Renaming candidates therefore preserves the probability of each child.
  const remainder = second.filter((value) => !prefix.includes(value));
  const child = [...prefix, ...remainder.slice(0, count - cut)];
  show({ kind: "genetic", parents, child: [], cut }, parents.flat());
  show({ kind: "genetic", parents, child, cut }, child);

  const unused = remainder.slice(count - cut);
  const mutatedIndex = rng(count);
  const mutated = child.slice();
  mutated[mutatedIndex] = unused[rng(unused.length)];
  show(
    { kind: "genetic", parents, child: mutated, cut, mutatedIndex },
    mutated,
  );
  mutated.forEach(select);
});

export const reservoir = withTrace((values, count, rng, show, select) => {
  const slots: number[] = [];
  values.forEach((value, index) => {
    const seen = index + 1;
    const position = index < count ? index : rng(seen);
    const replacedIndex =
      index >= count && position < count ? position : undefined;
    if (position < count) slots[position] = value;
    // Skip unchanged snapshots between updates and still show the last item.
    if (position < count || seen === values.length) {
      const snapshot = slots.slice();
      show(
        { kind: "reservoir", seen, value, slots: snapshot, replacedIndex },
        snapshot,
      );
    }
  });
  slots.forEach(select);
});

export const quickselect = withTrace((values, count, rng, show, select) => {
  // Unique random priorities make the lowest ranks a uniform subset.
  const priority = partialShuffle(values, values.length, rng);
  const rank = new Map(priority.map((value, index) => [value, index]));
  let active = values.slice();
  let kept: number[] = [];
  let discarded: number[] = [];
  while (active.length) {
    const pivot = active[rng(active.length)];
    const pivotRank = rank.get(pivot)!;
    const lower = active.filter((value) => rank.get(value)! < pivotRank);
    const higher = active.filter((value) => rank.get(value)! > pivotRank);
    const partition = { kind: "quickselect" as const, pivot, lower, higher };
    show({ ...partition, kept, discarded, narrowed: false }, active);

    if (pivotRank === count - 1) {
      kept = [...kept, ...lower, pivot];
      discarded = [...discarded, ...higher];
      active = [];
    } else if (pivotRank < count - 1) {
      kept = [...kept, ...lower, pivot];
      active = higher;
    } else {
      discarded = [...discarded, pivot, ...higher];
      active = lower;
    }
    show({ ...partition, kept, discarded, narrowed: true }, active);
  }
  kept.forEach(select);
});
